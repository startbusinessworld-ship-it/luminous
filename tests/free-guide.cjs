// Free guide by e-mail (lib/newsletter.js, lib/guide-email.js), with the database and the mail service replaced.
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), Module = require('node:module');
let saved, count = 1, fail = null, mails = [], status = 200;
const token = '00000000-0000-4000-8000-000000000000';
const table = {
  upsert(row) { saved = row; return {select: () => ({single: async () => fail ? {error: fail} : {data: {token}}})}; },
  select: () => ({like: () => ({gte: async () => ({count})})})
};
const load = Module._load;
Module._load = (name, ...rest) => name === '@supabase/supabase-js' ? {createClient: () => ({from: () => table})} : load(name, ...rest);
global.fetch = async (url, options) => { mails.push({url, ...options, body: JSON.parse(options.body)}); return {ok: status === 200, status}; };
process.env.RESEND_API_KEY = 'test'; console.error = () => {};
const {guide} = require('../lib/newsletter.js'), email = require('../lib/guide-email.js');
const ask = async body => { mails = []; saved = null; const res = {status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; }}; await guide({body}, res); return res; };
(async () => {
  let r = await ask({email: 'no'}); assert.equal(r.code, 400); assert.equal(saved, null);
  r = await ask({email: 'a@b.co', website: 'x'}); assert.deepEqual([r.body.saved, saved, mails.length], [true, null, 0], 'a robot is thanked, nothing happens');
  r = await ask({email: ' Ana@B.co', lang: 'fr', page: '/articles/x'});
  assert.deepEqual(r.body, {saved: true, sent: true}); assert.match(saved.page, /^guide \d{4}-\d\d-\d\dT\d\d:\d\dZ \/articles\/x$/); assert.equal(saved.unsubscribed_at, null);
  assert.equal(mails[0].body.to, 'ana@b.co'); assert.ok(mails[0].body.html.includes('/downloads/guide-societe-hong-kong.pdf') && mails[0].body.html.includes(token));
  status = 500; r = await ask({email: 'a@b.co'}); assert.deepEqual(r.body, {saved: true, sent: false}, 'mail refused: the page gives the guide'); status = 200;
  count = 41; r = await ask({email: 'a@b.co'}); assert.deepEqual([r.body.sent, mails.length], [false, 0], 'daily limit'); count = 1;
  fail = {message: 'x'}; r = await ask({email: 'a@b.co'}); assert.deepEqual([r.code, mails.length], [503, 0]);
  const root = path.join(__dirname, '..');
  for (const lang of ['en', 'fr', 'es', 'zh']) {
    const m = email({lang, unsubscribeUrl: 'https://x/u'});
    assert.ok(fs.existsSync(path.join(root, m.html.match(/\/downloads\/[^"]+/)[0])) && m.html.includes('https://x/u') && !/USD|undefined/.test(m.html + m.text), lang);
  }
  // The three e-mails after the guide
  const G = require('../lib/guide-followups.js'), now = Date.parse('2027-01-20T12:00:00Z'), ago = d => new Date(now - d * 86400000).toISOString();
  const row = (d, x) => ({email: 'a@b.co', lang: 'fr', token, page: `guide ${ago(d).slice(0, 16)}Z /fr`, created_at: ago(90), unsubscribed_at: null, ...x});
  const step = (r, f = {}, known = [], start = ago(30)) => G.plan([r], [{email: 'a@b.co', ...f}], new Set(known), {start, now})[0]?.step;
  assert.deepEqual([1, 2.1, 5.1, 9.1, 11.1].map(d => step(row(d))), [undefined, 'g1', 'g2', 'g3', undefined]);
  assert.equal(step(row(2.1), {email_sent: {g1: ago(0)}}), undefined, 'not twice');
  assert.equal(step(row(5.1), {email_sent: {g1: ago(3)}}), 'g2');
  for (const [why, r, f, known] of [['unsubscribed', row(2.1, {unsubscribed_at: ago(1)})], ['stopped', row(2.1), {stopped_at: ago(1)}], ['left the follow-ups', row(2.1), {unsubscribed_at: ago(1)}], ['prospect or client', row(2.1), {}, ['a@b.co']], ['news only', row(2.1, {page: '/fr'})]])
    assert.equal(step(r, f, known), undefined, why);
  assert.equal(step(row(2.1), {}, [], null), undefined, 'off without a start date');
  assert.equal(step(row(5.1), {}, [], ago(3)), undefined, 'asked before the start');
  for (const lang of ['en', 'fr', 'es', 'zh']) for (const [s] of G.STEPS) {
    const m = G.email(s, {lang, unsubscribeUrl: 'https://x/u'});
    assert.ok(m.html.includes('https://x/u') && !/undefined|USD|HKD/.test(m.html + m.text), lang + s);
    for (const [, u] of m.html.matchAll(/href="https:\/\/www\.luminoscorp\.com(\/[^"?#]+)/g)) assert.ok(fs.existsSync(path.join(root, u + '.html')), u);
  }
  console.log('free guide ok');
})().catch(e => { console.log(e); process.exit(1); });
