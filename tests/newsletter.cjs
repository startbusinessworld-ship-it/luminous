const assert = require('node:assert/strict');
const {subscriber, subscribe, unsubscribe} = require('../lib/newsletter.js');
const response = () => ({code: 0, body: null, setHeader() {}, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; }, send(b) { this.body = b; return this; }});
assert.deepEqual(subscriber({email: ' Ana@Example.COM ', lang: 'fr', page: '/fr'}), {email: 'ana@example.com', lang: 'fr', page: '/fr'});
assert.equal(subscriber({email: 'a@b.co', lang: 'zh-CN'}).lang, 'zh');
assert.equal(subscriber({email: 'a@b.co', lang: 'de'}).lang, 'en', 'unknown language: English');
for (const email of ['', 'ana', 'ana@example', 'a b@c.fr', null, {}, 'a'.repeat(250) + '@b.co']) assert.equal(subscriber({email}), null, String(email));
const F = require('../followup-texts.js');
for (const lang of ['en', 'fr', 'es', 'zh']) for (const m of [F.email('d1', {lang}), F.renewalEmail({lang, name: 'Ana', company: 'Ana Limited', due: '2027-03-01'})])
  for (const part of [m.html, m.text]) assert.equal(part.split('/news?lang=' + lang).length, 2, 'one invitation per email, ' + lang);
(async () => {
  let res = response(); await subscribe({body: {email: 'no'}}, res); assert.equal(res.code, 400);
  res = response(); await subscribe({body: {email: 'a@b.co', website: 'x'}}, res); assert.equal(res.code, 200, 'a robot is thanked and not saved');
  res = response(); await unsubscribe({method: 'GET', query: {t: '"><script>'}}, res); assert.equal(res.code, 400);
  res = response(); await unsubscribe({method: 'GET', query: {t: '00000000-0000-4000-8000-000000000000'}}, res);
  assert.ok(res.code === 200 && res.body.includes('method="post"'), 'opening the link does not unsubscribe by itself');
  console.log('newsletter ok');
})();
