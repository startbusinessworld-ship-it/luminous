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
  assert.deepEqual(r.body, {saved: true, sent: true}); assert.equal(saved.page, 'guide /articles/x'); assert.equal(saved.unsubscribed_at, null);
  assert.equal(mails[0].body.to, 'ana@b.co'); assert.ok(mails[0].body.html.includes('/downloads/guide-societe-hong-kong.pdf') && mails[0].body.html.includes(token));
  status = 500; r = await ask({email: 'a@b.co'}); assert.deepEqual(r.body, {saved: true, sent: false}, 'mail refused: the page gives the guide'); status = 200;
  count = 41; r = await ask({email: 'a@b.co'}); assert.deepEqual([r.body.sent, mails.length], [false, 0], 'daily limit'); count = 1;
  fail = {message: 'x'}; r = await ask({email: 'a@b.co'}); assert.deepEqual([r.code, mails.length], [503, 0]);
  const root = path.join(__dirname, '..');
  for (const lang of ['en', 'fr', 'es', 'zh']) {
    const m = email({lang, unsubscribeUrl: 'https://x/u'});
    assert.ok(fs.existsSync(path.join(root, m.html.match(/\/downloads\/[^"]+/)[0])) && m.html.includes('https://x/u') && !/USD|undefined/.test(m.html + m.text), lang);
  }
  console.log('free guide ok');
})().catch(e => { console.log(e); process.exit(1); });
