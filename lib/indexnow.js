// Tells Bing (used by Copilot and ChatGPT search) and the other IndexNow engines which pages are new, changed or removed.
// Runs in the hourly job (lib/lead-followups.js) and does nothing until a new version of the site is online. It then reads every page
// of the sitemaps and compares its title, description and own text with the last announcement, kept in admin_settings.indexnow.
// A change to the shared menu, footer or styles is not a page change. A failed run is not recorded: the next hour tries again.
// GET /api/project-lead?action=indexnow shows the last announcement.
// (GitHub Actions was tried first, December 2026: the jobs stayed queued and never started.)
const {createHash} = require('node:crypto');
const {createClient} = require('@supabase/supabase-js');

const HOST = 'www.luminoscorp.com';
const SITE = 'https://' + HOST;
// Public by design: the engines read KEY.txt on the site to check that it is ours.
const KEY = '3a63d7e432091b732a4b656a0d2638eb';
const SITEMAPS = ['/sitemap.xml', '/video-sitemap.xml'];
const AT_ONCE = 40;

let client;
const db = () => client || (client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {auth: {persistSession: false, autoRefreshToken: false}}));
const checked = result => { if (result.error) throw result.error; return result.data; };
const version = () => process.env.VERCEL_GIT_COMMIT_SHA || process.env.VERCEL_URL || '';

const addresses = xml => [...new Set([...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(m => m[1]).filter(url => url.startsWith(SITE + '/')))];

/** What a reader or a search engine sees of the page itself: title, description, text of <main>. */
function fingerprint(html) {
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '';
  const description = html.match(/<meta\b[^>]*name="description"[^>]*>/i)?.[0] || '';
  const body = html.replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<body\b[^>]*>/i, '');
  const own = (body.match(/<main\b[\s\S]*<\/main>/i)?.[0] || body.replace(/<(header|footer|nav)\b[\s\S]*?<\/\1>/gi, ' '))
    .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ');
  return createHash('sha256').update([title, description, own].join('\n').replace(/\s+/g, ' ').trim()).digest('hex').slice(0, 12);
}

const compare = (before, after) => [...Object.keys(after).filter(path => before[path] !== after[path]), ...Object.keys(before).filter(path => !(path in after))];

async function get(url) {
  const response = await fetch(url, {signal: AbortSignal.timeout(15000), cache: 'no-store'});
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.text();
}

async function readSite() {
  const urls = addresses((await Promise.all(SITEMAPS.map(path => get(SITE + path)))).join('\n')), pages = {};
  let next = 0;
  await Promise.all(Array.from({length: AT_ONCE}, async () => {
    while (next < urls.length) {
      const url = urls[next++];
      pages[url.slice(SITE.length)] = fingerprint(await get(url));
    }
  }));
  return pages;
}

async function announce(paths) {
  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST', signal: AbortSignal.timeout(15000),
    headers: {'Content-Type': 'application/json; charset=utf-8'},
    body: JSON.stringify({host: HOST, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: paths.map(path => SITE + path)})
  });
  if (![200, 202].includes(response.status)) throw new Error(`IndexNow ${response.status} ${(await response.text()).slice(0, 200)}`);
}

async function last() {
  const row = checked(await db().from('admin_settings').select('value').eq('key', 'indexnow').maybeSingle());
  return row ? JSON.parse(row.value) : null;
}

async function run() {
  if (process.env.VERCEL_ENV !== 'production' || !version()) return {skipped: 'not production'};
  const before = await last();
  if (before?.version === version()) return {skipped: 'same version'};
  const pages = await readSite(), changed = compare(before?.pages || {}, pages), at = new Date().toISOString();
  if (changed.length) await announce(changed);
  const sent = changed.length ? {at, count: changed.length, paths: changed.slice(0, 20)} : before?.sent || null;
  checked(await db().from('admin_settings').upsert({key: 'indexnow', value: JSON.stringify({version: version(), checkedAt: at, sent, pages}), updated_at: at}, {onConflict: 'key'}));
  return {announced: changed.length};
}

async function status(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const state = await last();
  return res.status(200).json(state ? {version: state.version, checkedAt: state.checkedAt, pages: Object.keys(state.pages).length, sent: state.sent} : {sent: null});
}

module.exports = {KEY, SITE, addresses, fingerprint, compare, readSite, run, status};
