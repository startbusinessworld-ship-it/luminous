// node tests/indexnow.cjs : which pages are announced to Bing when a new version of the site is online.
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const {KEY, SITE, addresses, fingerprint, compare} = require('../lib/indexnow.js');

const page = (main, menu = 'menu', title = 'T') => `<title>${title}</title><body><nav>${menu}</nav><main>${main}</main></body>`;
assert.equal(fingerprint(page('one')), fingerprint(page('<p class="new"> one </p>', 'new menu')), 'menu and styles do not count');
assert.notEqual(fingerprint(page('one')), fingerprint(page('two')));
assert.notEqual(fingerprint(page('one')), fingerprint(page('one', 'menu', 'New title')));
assert.deepEqual(compare({'/': 'a', '/x': 'b', '/gone': 'c'}, {'/': 'a', '/x': 'B', '/new': 'd'}), ['/x', '/new', '/gone']);
assert.equal(compare({}, {'/': 'a', '/x': 'b'}).length, 2, 'first time: everything');

const root = path.join(__dirname, '..'), read = file => fs.readFileSync(path.join(root, file), 'utf8');
const file = url => { const r = decodeURI(new URL(url).pathname).replace(/^\/|\/$/g, '') || 'index'; return [r + '.html', r + '/index.html'].some(f => fs.existsSync(path.join(root, f))); };
assert.equal(read(KEY + '.txt').trim(), KEY);
const urls = addresses(read('sitemap.xml') + read('video-sitemap.xml'));
assert(urls.length > 500);
assert.deepEqual(urls.filter(url => !file(url)), [], 'every page of the sitemaps has a file');

const llms = read('llms.txt');
assert(llms.startsWith('# Luminos\n\n> '));
for (const [, url] of llms.matchAll(/\]\((https:[^)]+)\)/g)) assert(url.startsWith(SITE) && file(url), url);
assert(!/licen[cs]ed|TCSP provider/i.test(llms.split('## ')[0]), 'Luminos is never presented as licensed');
console.log(`indexnow: ok (${urls.length} pages)`);
