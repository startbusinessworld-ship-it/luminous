#!/usr/bin/env node
/*
 * Locked pages: articles that rank on Google and must not change.
 *
 *   node scripts/locked-pages.cjs                                    check (runs before every Vercel deployment)
 *   node scripts/locked-pages.cjs lock /articles/x --why "..."       protect one more page as it is now
 *   node scripts/locked-pages.cjs accept /articles/x --approval "..."  record a change the owner approved
 *   node scripts/locked-pages.cjs unlock /articles/x --approval "..."  stop protecting a page
 *
 * --approval takes the owner's own words and their date. Never run accept or unlock without them.
 * What is and is not covered: see CLAUDE.md. No dependencies: this runs before npm install.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = process.env.LOCKED_PAGES_ROOT || path.resolve(__dirname, '..');
const LIST = path.join(ROOT, 'scripts/locked-pages.json');
const HOST = 'https://www.luminoscorp.com';
const KEPT_ATTRIBUTES = ['id', 'href', 'src', 'srcset', 'poster', 'alt', 'hidden'];
const PARTS = {
  title: 'title',
  description: 'description',
  google: 'indexing tags (canonical, robots, language)',
  structuredData: 'structured data',
  content: 'content (text, headings, links, images)',
};

const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');
const hash = value => crypto.createHash('sha256').update(value).digest('hex').slice(0, 24);
const tidy = value => value.replace(/\s+/g, ' ').trim();
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
const decode = value => value.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (all, name) => {
  if (/^#x/i.test(name)) return String.fromCodePoint(parseInt(name.slice(2), 16));
  if (name[0] === '#') return String.fromCodePoint(Number(name.slice(1)));
  return ENTITIES[name] ?? all;
});

function attributes(tag) {
  const found = {};
  for (const m of tag.replace(/^<\/?[\w-]+/, '').matchAll(/([^\s=>\/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))
    found[m[1].toLowerCase()] ??= tidy(decode(m[2] ?? m[3] ?? m[4] ?? ''));
  return found;
}

const tags = (html, name) => (html.match(new RegExp(`<${name}\\b(?:"[^"]*"|'[^']*'|[^>"'])*>`, 'gi')) || []).map(attributes);
// ?v=12 on our own files only refreshes the browser cache.
const withoutVersion = url => /^\/(?!\/)/.test(url) ? url.replace(/\?v=[^#\s,]*/g, '') : url;
const sortKeys = value => Array.isArray(value) ? value.map(sortKeys)
  : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(k => [k, sortKeys(value[k])]))
  : value;

/** The page's own part: <main>, or the article, without the shared menu and footer. */
function ownPart(html) {
  const body = html.replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<body\b[^>]*>/i, '');
  const main = body.match(/<main\b[\s\S]*<\/main>/i);
  return (main ? main[0] : body
    .replace(/<header\b[^>]*unified-header[\s\S]*?<\/header>/gi, '')
    .replace(/<footer\b[^>]*unified-footer[\s\S]*?<\/footer>/gi, ''))
    .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, '');
}

function content(html) {
  const out = [];
  for (const piece of ownPart(html).match(/<(?:"[^"]*"|'[^']*'|[^>"'])*>|[^<]+/g) || []) {
    if (piece[0] !== '<') { const text = tidy(decode(piece)); if (text) out.push(text); continue; }
    const name = (piece.match(/^<\/?[\w-]+/) || [''])[0].toLowerCase();
    if (!name || name.startsWith('</')) continue;
    const a = attributes(piece);
    out.push(name + KEPT_ATTRIBUTES.filter(k => k in a).map(k => ` ${k}=${withoutVersion(a[k])}`).join('') + '>');
  }
  return out;
}

function describe(html) {
  const head = html.split(/<body\b/i)[0].replace(/<!--[\s\S]*?-->/g, '');
  const meta = tags(head, 'meta');
  const named = (key, name) => meta.filter(m => (m[key] || '').toLowerCase() === name).map(m => m.content);
  const links = tags(head, 'link').filter(l => /^(canonical|alternate)$/i.test(l.rel || ''));
  const data = [...html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)]
    .map(m => { try { return JSON.stringify(sortKeys(JSON.parse(m[1]))); } catch { return 'invalid JSON: ' + tidy(m[1]); } });
  return {
    title: [tidy(decode((head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i) || [, ''])[1])), ...named('property', 'og:title')],
    description: [...named('name', 'description'), ...named('property', 'og:description')],
    google: [
      'lang ' + ((tags(html, 'html')[0] || {}).lang || ''),
      ...['robots', 'googlebot'].flatMap(n => named('name', n).map(v => `${n} ${v}`)),
      ...links.map(l => `${l.rel} ${l.hreflang || ''} ${l.href}`).sort(),
      ...meta.filter(m => m['http-equiv']).map(m => `${m['http-equiv']} ${m.content}`),
    ],
    structuredData: data.sort(),
    content: content(html),
  };
}

const fingerprints = page => Object.fromEntries(Object.keys(PARTS).map(k => [k, hash(JSON.stringify(page[k]))]));
const fileOf = address => address.slice(1) + '.html';

/** Does a Vercel "source" pattern (/a/:slug*, /(.*)) catch this address? */
function catches(source, address) {
  const pattern = source
    .replace(/\/:\w+\*/g, '(?:/.*)?').replace(/\/:\w+\+/g, '/.+').replace(/:\w+(\([^)]*\))/g, '$1').replace(/:\w+\??/g, '[^/]+');
  try { return new RegExp(`^${pattern}/?$`).test(address); } catch { return true; }
}

/** Everything outside the page's file that can take its address away. */
function addressProblems(address) {
  const problems = [];
  const vercel = JSON.parse(read('vercel.json'));
  if (!vercel.cleanUrls || vercel.trailingSlash !== false) problems.push('vercel.json: cleanUrls or trailingSlash changed, every address changes');
  for (const kind of ['redirects', 'rewrites', 'routes'])
    for (const rule of vercel[kind] || [])
      if (catches(rule.source || rule.src || '', address)) problems.push(`vercel.json: ${kind} sends the address to ${rule.destination || rule.dest}`);
  for (const rule of vercel.headers || [])
    if (catches(rule.source, address) && rule.headers.some(h => /^x-robots-tag$/i.test(h.key))) problems.push('vercel.json: an X-Robots-Tag header applies to the page');
  if (!read('sitemap.xml').includes(`<loc>${HOST}${address}</loc>`)) problems.push('sitemap.xml: the address is missing');
  for (const line of read('robots.txt').split('\n')) {
    const rule = (line.match(/^\s*disallow:\s*(\S+)/i) || [])[1];
    if (rule && new RegExp('^' + rule.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')).test(address)) problems.push(`robots.txt: "${line.trim()}" blocks the page`);
  }
  return problems;
}

function missingFiles(page) {
  const files = page.content.flatMap(line => [...line.matchAll(/ (?:src|poster)=(\/[^\s>#?]+)/g)].map(m => decodeURI(m[1])));
  return [...new Set(files)].filter(f => !fs.existsSync(path.join(ROOT, f))).map(f => `image or video deleted: ${f}`);
}

function problemsOf(address, locked) {
  if (!fs.existsSync(path.join(ROOT, fileOf(address)))) return [`page deleted or moved: ${fileOf(address)}`];
  const page = describe(read(fileOf(address)));
  const now = fingerprints(page);
  const problems = Object.keys(PARTS).filter(k => now[k] !== locked.fingerprints[k]).map(k =>
    `${PARTS[k]} changed` + (k === 'title' || k === 'description' ? `\n      locked: ${locked[k]}\n      now:    ${page[k][0] ?? '(none)'}` : ''));
  return [...problems, ...addressProblems(address), ...missingFiles(page)];
}

function record(address, why) {
  const page = describe(read(fileOf(address)));
  return { why, lockedOn: today(), title: page.title[0], description: page.description[0], fingerprints: fingerprints(page) };
}

const today = () => new Date().toISOString().slice(0, 10);
const load = () => JSON.parse(fs.readFileSync(LIST, 'utf8'));
const save = list => fs.writeFileSync(LIST, JSON.stringify(list, null, 2) + '\n');
const stop = message => { console.error(message); process.exit(1); };

function check() {
  const { pages } = load();
  const broken = Object.entries(pages).map(([a, p]) => [a, problemsOf(a, p)]).filter(([, problems]) => problems.length);
  if (!broken.length) return console.log(`Locked pages: ${Object.keys(pages).length} checked, none changed.`);
  stop(`LOCKED PAGES CHANGED. These pages rank on Google and the owner wants them left alone.\n\n`
    + broken.map(([a, problems]) => `  ${a}\n${problems.map(p => `    - ${p}`).join('\n')}`).join('\n')
    + `\n\nPut the page back: git diff origin/main -- ${fileOf(broken[0][0])}, then undo the change.`
    + `\nIf the page states something that is no longer true, ask the owner first. See "Locked pages" in CLAUDE.md.`);
}

function main([command = 'check', ...rest]) {
  if (command === 'check') return check();
  const at = rest.findIndex(a => a.startsWith('--'));
  const addresses = at < 0 ? rest : rest.slice(0, at);
  const words = at < 0 ? '' : rest.slice(at + 1).join(' ').trim();
  const flag = command === 'lock' ? '--why' : '--approval';
  if (!['lock', 'accept', 'unlock'].includes(command) || !addresses.length || rest[at] !== flag || !words)
    stop(`Usage: node scripts/locked-pages.cjs [check | lock <address...> --why "..." | accept|unlock <address...> --approval "owner's words, date"]`);
  const list = load();
  for (const address of addresses) {
    const known = list.pages[address];
    if (command === 'lock') {
      if (known) stop(`${address} is already locked. To record an approved change, use accept.`);
      const page = record(address, words);
      const problems = [...addressProblems(address), ...missingFiles(describe(read(fileOf(address))))];
      if (problems.length) stop(`${address} cannot be locked yet:\n  - ${problems.join('\n  - ')}`);
      list.pages[address] = page;
    } else {
      if (!known) stop(`${address} is not locked.`);
      list.approvals.push({ date: today(), page: address, action: command, approval: words });
      if (command === 'accept') list.pages[address] = record(address, known.why);
      else delete list.pages[address];
    }
  }
  save(list);
  console.log(`${command}: ${addresses.join(', ')}`);
}

main(process.argv.slice(2));
