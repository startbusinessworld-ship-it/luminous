#!/usr/bin/env node
/*
 * Tells Bing (used by Copilot and ChatGPT search) and the other IndexNow engines which pages are new, changed or removed.
 *
 *   node scripts/indexnow.cjs <previous commit>   pages whose title, description or own text differ from that commit
 *   node scripts/indexnow.cjs --all               every page of the sitemaps
 *   add --dry-run to print the list and send nothing
 *
 * Run by .github/workflows/indexnow.yml after each production deployment. A change to the shared menu, footer or styles
 * is not a page change. If the previous commit has no key file, IndexNow was never used: every page is sent.
 * The key is public by design: the engines read it at the address below to check that the site is ours.
 */
const {execFileSync} = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const HOST = 'www.luminoscorp.com';
const SITE = 'https://' + HOST;
const KEY = '3a63d7e432091b732a4b656a0d2638eb';
const KEY_FILE = KEY + '.txt';
const SITEMAPS = ['sitemap.xml', 'video-sitemap.xml'];

const now = file => { try { return fs.readFileSync(path.join(ROOT, file), 'utf8'); } catch { return null; } };
const at = commit => file => {
  try { return execFileSync('git', ['show', `${commit}:${file}`], {cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 27, stdio: ['ignore', 'pipe', 'ignore']}); } catch { return null; }
};
const addresses = read => new Set(SITEMAPS.flatMap(file => [...(read(file) || '').matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(m => m[1])).filter(url => url.startsWith(SITE + '/') || url === SITE));

/** What a reader or a search engine sees of the page itself: title, description, text of <main>. */
function content(read, url) {
  const route = decodeURI(new URL(url).pathname).replace(/^\/|\/$/g, '');
  const html = read((route || 'index') + '.html') ?? read(route + '/index.html');
  if (html === null) return null;
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '';
  const description = html.match(/<meta\b[^>]*name="description"[^>]*>/i)?.[0] || '';
  const body = html.replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<body\b[^>]*>/i, '');
  const own = (body.match(/<main\b[\s\S]*<\/main>/i)?.[0] || body.replace(/<(header|footer|nav)\b[\s\S]*?<\/\1>/gi, ' '))
    .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ');
  return [title, description, own].join('\n').replace(/\s+/g, ' ').trim();
}

function changed(before, after) {
  const old = addresses(before), current = addresses(after);
  if (!before(KEY_FILE)) return [...current];
  return [...[...current].filter(url => !old.has(url) || content(before, url) !== content(after, url)), ...[...old].filter(url => !current.has(url))];
}

const wait = seconds => new Promise(done => setTimeout(done, seconds * 1000));

async function send(urlList) {
  // The new version can take a moment to reach the public address.
  for (let i = 0; ; i++) {
    const live = await fetch(`${SITE}/${KEY_FILE}`, {cache: 'no-store'}).then(async r => r.ok && (await r.text()).trim() === KEY, () => false);
    if (live) break;
    if (i === 9) throw new Error(`the key file is not online: ${SITE}/${KEY_FILE}`);
    await wait(20);
  }
  for (let i = 0; ; i++) {
    const r = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: {'Content-Type': 'application/json; charset=utf-8'},
      body: JSON.stringify({host: HOST, key: KEY, keyLocation: `${SITE}/${KEY_FILE}`, urlList}),
    });
    console.log(`IndexNow answered ${r.status} ${await r.text()}`);
    if (r.status === 200 || r.status === 202) return;
    if (i === 3 || (r.status < 500 && r.status !== 403 && r.status !== 429)) throw new Error(`IndexNow refused the list (${r.status})`);
    await wait(60 * (i + 1));
  }
}

async function main() {
  const args = process.argv.slice(2), commit = args.find(a => !a.startsWith('--'));
  if (!commit && !args.includes('--all')) throw new Error('give the previous commit, or --all');
  if (commit) execFileSync('git', ['rev-parse', '--verify', '--quiet', `${commit}^{commit}`], {cwd: ROOT});
  const list = args.includes('--all') ? [...addresses(now)] : changed(at(commit), now);
  console.log(`${list.length} page(s) to announce`);
  list.forEach(url => console.log(url));
  if (list.length && !args.includes('--dry-run')) await send(list);
}

if (require.main === module) main().catch(error => { console.error(error.message); process.exit(1); });
module.exports = {KEY, KEY_FILE, addresses, content, changed, now};
