// node tests/indexnow.cjs : which pages are announced to Bing after a deployment.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const {KEY, KEY_FILE, addresses, content, changed, now} = require('../scripts/indexnow.cjs');

const S = 'https://www.luminoscorp.com';
const site = (pages, extra = {}) => {
  const files = {[KEY_FILE]: KEY, 'sitemap.xml': Object.keys(pages).map(r => `<loc>${S}${r}</loc>`).join(''), ...extra};
  for (const [r, main] of Object.entries(pages)) files[(r.slice(1) || 'index') + '.html'] = `<title>T</title><body><nav>${extra.menu || 'menu'}</nav><main>${main}</main></body>`;
  return file => files[file] ?? null;
};
const before = site({'/': 'home', '/a': 'one', '/gone': 'x'});
assert.deepStrictEqual(changed(before, before), []);
assert.deepStrictEqual(changed(before, site({'/': 'home', '/a': 'two', '/new': 'n'})), [`${S}/a`, `${S}/new`, `${S}/gone`]);
assert.deepStrictEqual(changed(before, site({'/': 'home', '/a': 'one', '/gone': 'x'}, {menu: 'new menu'})), [], 'a menu change is not a page change');
assert.deepStrictEqual(changed(site({'/a': 'one'}, {[KEY_FILE]: null}), site({'/a': 'one'})), [`${S}/a`], 'first time: everything');

assert.strictEqual(fs.readFileSync(path.join(__dirname, '..', KEY_FILE), 'utf8').trim(), KEY);
const urls = [...addresses(now)];
assert(urls.length > 500);
assert.deepStrictEqual(urls.filter(u => content(now, u) === null), [], 'every page of the sitemaps has a file');

const llms = now('llms.txt');
assert(llms.startsWith('# Luminos\n\n> '));
for (const [, url] of llms.matchAll(/\]\((https:[^)]+)\)/g)) assert(content(now, url) !== null, url);
assert(!/licen[cs]ed|TCSP provider/i.test(llms.split('## ')[0]), 'Luminos is never presented as licensed');
console.log(`indexnow: ok (${urls.length} pages)`);
