// Marketing figures and quotes of /admin, without network. node tests/admin-pages.cjs
const assert = require('node:assert/strict');
const {channel, page, summarise} = require('../lib/admin-marketing'), quotes = require('../lib/quotes');
for (const [ref, utm, want] of [['www.google.com', '', 'seo'], ['google.co.uk', '', 'seo'], ['www.google.com', 'google_ads', 'google-ads'], ['chatgpt.com', '', 'geo'], ['', 'chatgpt.com', 'geo'], ['gemini.google.com', '', 'geo'], ['www.perplexity.ai', '', 'geo'],
  ['l.instagram.com', '', 'social'], ['youtu.be', '', 'social'], ['l.facebook.com', 'meta_ads', 'meta-ads'], ['mail.google.com', '', 'emails'], ['business.google.com', '', 'gbp'], ['', '', 'direct'], ['notgoogle.com', '', 'direct'], ['netflix.com', '', 'direct'], [null, null, 'direct']]) assert.equal(channel(ref, utm), want, `${ref} ${utm}`);
for (const [a, b] of [['/index.html', '/'], ['/', '/'], ['/articles/x.html', '/articles/x'], ['/fr/blog/', '/fr/blog'], ['/hong-kong · button', '/hong-kong'], [null, '/']]) assert.equal(page(a), b);
const s = summarise([{path: '/a', referrer: 'chatgpt.com'}, {path: '/a.html', referrer: 'www.google.fr'}, {path: '/', referrer: ''}]);
assert.deepEqual([s.total, s.pages['/a'], s.assistants.ChatGPT, s.landing.seo], [3, 2, 1, [['/a', 1]]]);

const rows = [];
const db = {from: () => { const t = []; let op = 'select', val, one; const q = {
  select: () => q, like: (k, v) => (t.push(r => r[k].startsWith(v.replace('%', ''))), q), eq: (k, v) => (t.push(r => r[k] === v), q), maybeSingle: () => (one = true, q),
  insert: v => (op = 'insert', val = v, q), update: v => (op = 'update', val = v, q), delete: () => (op = 'delete', q),
  then: (ok, no) => Promise.resolve().then(() => {
    if (op === 'insert') { if (rows.some(r => r.key === val.key)) return {error: {code: '23505'}}; rows.push(val); return {data: null}; }
    const hit = rows.filter(r => t.every(f => f(r)));
    if (op === 'update') hit.forEach(r => Object.assign(r, val));
    if (op === 'delete') hit.forEach(r => rows.splice(rows.indexOf(r), 1));
    return {data: one ? hit[0] || null : hit};
  }).then(ok, no)}; return q; }};
(async () => {
  rows.push({key: 'admin_password', value: 'secret'});
  const base = {email: ' A@Example.com', service: 'China company', amount: '4200.5', currency: 'XXX', lang: 'en'}, year = new Date().getFullYear();
  const [a, b] = await Promise.all([quotes.save(db, base), quotes.save(db, base)]); // at the same time: two numbers
  assert.deepEqual([a.number, b.number].sort(), [`D-${year}-001`, `D-${year}-002`]);
  assert.deepEqual([a.email, a.amount, a.currency, a.status], ['a@example.com', 4200.5, 'USD', 'draft']);
  await quotes.status(db, {number: a.number, status: 'accepted'});
  const edited = await quotes.save(db, {...base, number: a.number, amount: 10});
  assert.deepEqual([edited.status, edited.amount, edited.created_at], ['accepted', 10, a.created_at]);
  for (const bad of [{email: 'x'}, {amount: 0}, {amount: 'abc'}, {service: ''}, {valid: '1/2/27'}, {number: 'admin_password'}, {number: 'D-2020-999'}]) await assert.rejects(quotes.save(db, {...base, ...bad}), e => e.status === 400);
  await assert.rejects(quotes.remove(db, {number: 'admin_password'}));
  await quotes.remove(db, {number: b.number});
  assert.deepEqual((await quotes.list(db)).map(q => q.number), [a.number]);
  assert.equal(rows[0].value, 'secret');
  console.log('PASS admin pages');
})();
