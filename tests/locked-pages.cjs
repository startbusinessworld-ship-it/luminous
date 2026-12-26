/* The lock must catch any change to a locked article, and let the shared parts of the site change. */
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const script = path.join(root, 'scripts/locked-pages.cjs');
const address = '/articles/hong-kong-company-formation';
const file = address.slice(1) + '.html';
const other = '/articles/is-hong-kong-tax-free';
const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'locked-'));
const run = (...args) => spawnSync('node', [script, ...args], { encoding: 'utf8', env: { ...process.env, LOCKED_PAGES_ROOT: copy } });

const { pages } = JSON.parse(fs.readFileSync(path.join(root, 'scripts/locked-pages.json'), 'utf8'));
for (const f of ['scripts/locked-pages.json', 'vercel.json', 'sitemap.xml', 'robots.txt', ...Object.keys(pages).map(a => a.slice(1) + '.html')]) {
  fs.mkdirSync(path.dirname(path.join(copy, f)), { recursive: true });
  fs.copyFileSync(path.join(root, f), path.join(copy, f));
}
for (const dir of ['photos', 'media']) fs.symlinkSync(path.join(root, dir), path.join(copy, dir));

/** Change one file, run the check, put the file back. */
function after(name, change) {
  const at = path.join(copy, name), before = fs.readFileSync(at, 'utf8'), changed = change(before);
  assert.notStrictEqual(changed, before, 'the test changed nothing');
  fs.writeFileSync(at, changed);
  const result = run();
  fs.writeFileSync(at, before);
  return result;
}
const caught = (label, name, change, message) => {
  const r = after(name, change);
  assert.strictEqual(r.status, 1, `${label}: not caught`);
  assert.match(r.stderr, message, label);
};
const allowed = (label, name, change) => assert.strictEqual(after(name, change).status, 0, `${label}: should be allowed`);
const json = change => text => { const v = JSON.parse(text); change(v); return JSON.stringify(v); };

try {
  assert.strictEqual(run().status, 0, 'the committed pages match the lock');

  caught('title', file, s => s.replace('<title>Hong Kong', '<title>HK'), /title changed/);
  caught('description', file, s => s.replace('name="description" content="How', 'name="description" content="See how'), /description changed/);
  caught('canonical', file, s => s.replace(/(rel="canonical" href=")[^"]*/, '$1https://www.luminoscorp.com/hong-kong'), /indexing tags/);
  caught('noindex', file, s => s.replace('</head>', '<meta name="robots" content="noindex"></head>'), /indexing tags/);
  caught('structured data', file, s => s.replace('"@type": "FAQPage"', '"@type": "WebPage"'), /structured data changed/);
  caught('a fee in the text', file, s => s.replace('<td>HKD 1,545', '<td>HKD 1,546'), /content/);
  caught('a heading level', file, s => s.replace('<h2 id="faq">', '<h3 id="faq">'), /content/);
  caught('a link', file, s => s.replace('href="/articles/hong-kong-company-cost"', 'href="/pricing"'), /content/);
  caught('an added block', file, s => s.replace('</article>', '<p>New offer</p></article>'), /content/);
  caught('a deleted video', file, s => s.replace(/src="\/media\/youtube\/[^"]*/, 'src="/media/gone.mp4'), /deleted: \/media\/gone\.mp4/);
  caught('a redirect', 'vercel.json', json(v => v.redirects.push({ source: address, destination: '/' })), /redirects sends/);
  caught('a pattern redirect', 'vercel.json', json(v => v.redirects.push({ source: '/articles/:slug*', destination: '/blog' })), /redirects sends/);
  caught('sitemap', 'sitemap.xml', s => s.replace(`<loc>https://www.luminoscorp.com${address}</loc>`, ''), /sitemap/);
  caught('robots.txt', 'robots.txt', s => s + '\nDisallow: /articles/\n', /robots\.txt/);
  fs.renameSync(path.join(copy, file), path.join(copy, 'moved.html'));
  assert.match(run().stderr, /deleted or moved/);
  fs.renameSync(path.join(copy, 'moved.html'), path.join(copy, file));

  allowed('menu', file, s => s.replace('aria-label="Main navigation">', 'aria-label="Main navigation"><a href="/new">New</a>'));
  allowed('footer', file, s => s.replace('© 2026 Luminos', '© 2027 Luminos'));
  allowed('stylesheet version', file, s => s.replace('site-design.css?v=1', 'site-design.css?v=2'));
  allowed('line breaks', file, s => s.replace('<h2 id="faq">', '\n\n<h2 id="faq">'));

  // A change goes through only with recorded approval.
  fs.writeFileSync(path.join(copy, file), fs.readFileSync(path.join(copy, file), 'utf8').replace('<td>HKD 1,545', '<td>HKD 1,600'));
  assert.strictEqual(run('accept', address).status, 1, 'accept without approval');
  assert.strictEqual(run('lock', address, '--why', 'again').status, 1, 'lock cannot replace accept');
  assert.strictEqual(run().status, 1);
  assert.strictEqual(run('accept', address, '--approval', 'yes, new fee').status, 0);
  assert.strictEqual(run().status, 0);
  assert.strictEqual(run('unlock', other, '--approval', 'yes, unlock it').status, 0);
  const list = JSON.parse(fs.readFileSync(path.join(copy, 'scripts/locked-pages.json'), 'utf8'));
  assert.ok(!list.pages[other]);
  assert.deepStrictEqual(list.approvals.slice(-2).map(a => a.approval), ['yes, new fee', 'yes, unlock it']);
} finally {
  fs.rmSync(copy, { recursive: true, force: true });
}
console.log('locked pages: ok');
