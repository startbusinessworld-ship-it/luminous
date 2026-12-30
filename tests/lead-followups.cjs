const assert = require('node:assert/strict');
const F = require('../followup-texts.js');
const M = require('../admin-model.js');
const {plan, planOld} = require('../lib/lead-followups.js');
const DAY = F.DAY, now = Date.parse('2026-12-30T12:00:00Z'), iso = t => new Date(t).toISOString();

// Which step is due
assert.equal(F.dueStep(now - 12 * 3600000, now, {}), null, 'nothing before D+1');
assert.equal(F.dueStep(now - 1.2 * DAY, now, {}), 'd1');
assert.equal(F.dueStep(now - 1.2 * DAY, now, {d1: 'x'}), null, 'not twice');
assert.equal(F.dueStep(now - 4 * DAY, now, {}), 'd3', 'a missed D+1 is skipped once D+3 is due');
assert.equal(F.dueStep(now - 4 * DAY, now, {d1: 'x'}), 'd3');
assert.equal(F.dueStep(now - 8 * DAY, now, {d3: 'x'}), 'd7');
assert.equal(F.dueStep(now - 8 * DAY, now, {d7: 'x'}), null);
assert.equal(F.dueStep(now - 10 * DAY, now, {}), null, 'expired after D+9');

// Emails and WhatsApp texts in every language
for (const lang of ['en', 'fr', 'es', 'zh']) for (const step of ['d1', 'd3', 'd7', 'review']) for (const service of ['hong_kong', 'china', 'china_visa', 'renewal']) {
  const m = F.email(step, {lang, name: 'Marie <b>Curie</b>', service, reviewUrl: 'https://g.page/r/x', unsubscribeUrl: 'https://www.luminoscorp.com/api/project-lead?action=unsubscribe&t=1'});
  assert.ok(m.subject && m.html && m.text, `${lang} ${step}`);
  assert.ok(!m.html.includes('<b>Curie'), 'name is escaped');
  assert.ok(m.html.includes('action=unsubscribe'), 'unsubscribe link');
  assert.ok(!/undefined|NaN/.test(m.html + m.text + m.subject), `${lang} ${step} ${service} complete`);
  const wa = F.whatsappText(step, {lang, name: 'Marie Curie', service, reviewUrl: 'https://g.page/r/x'});
  assert.ok(wa.length > 20 && !/undefined/.test(wa), `wa ${lang} ${step}`);
}
assert.ok(F.whatsappText('d1', {lang: 'fr', name: 'Marie Curie'}).startsWith('Bonjour Marie,'));
assert.ok(F.whatsappText('d1', {lang: 'de'}).startsWith('Hi,'), 'unknown language falls back to English, no name');

// French texts per service: the WhatsApp button opens with a message already written, shared pages open in French
assert.ok(F.email('d1', {lang: 'fr', service: 'china'}).html.includes('wa.me/85266455426?text=Bonjour'));
assert.ok(F.email('d3', {lang: 'fr', service: 'hong_kong'}).html.includes('/start?lang=fr'));
assert.notEqual(F.email('d3', {lang: 'fr', service: 'china'}).subject, F.email('d3', {lang: 'fr', service: 'renewal'}).subject);

// Who gets what
const since = iso(now - 20 * DAY);
const data = {
  profiles: [
    {id: 'u1', email: 'aff@example.com', created_at: iso(now - 2 * DAY)},
    {id: 'u2', email: 'old@example.com', created_at: iso(now - 30 * DAY)},
    {id: 'u3', email: 'looked@example.com', created_at: iso(now - 2 * DAY)}
  ],
  // u1 uses the link; u3 only opened the Affiliate tab and stays a prospect like any other.
  affiliates: [{id: 'a1', user_id: 'u1', joined_at: iso(now - 2 * DAY), clicks: 3}, {id: 'a3', user_id: 'u3', joined_at: iso(now - 2 * DAY), clicks: 0}],
  enquiries: [
    {email: 'new@example.com', name: 'Ana', phone: '+34 600', service: 'china', lang: 'es', created_at: iso(now - 1.5 * DAY)},
    {email: 'paid@example.com', created_at: iso(now - 3.5 * DAY)},
    {email: 'stop@example.com', created_at: iso(now - 3.5 * DAY)},
    {email: 'moved@example.com', created_at: iso(now - 3.5 * DAY)}
  ],
  leads: [{email: 'intake@example.com', created_at: iso(now - 7.5 * DAY)}],
  crmClients: [{email: 'moved@example.com', stage: 'docs_submitted', updated_at: iso(now - DAY)}, {email: 'done@example.com', stage: 'completed', updated_at: iso(now - DAY), created_at: iso(now - 60 * DAY)}],
  dossiers: [], documents: [], official: [], referrals: [], payoutRequests: [], notes: [], tasks: []
};
const payments = [{stripe_session_id: 's', email: 'paid@example.com', amount_paid: 149000, plan: 'formation-1', recorded_at: iso(now - DAY)}];
const clients = M.buildClients(data, payments);
const followups = [{email: 'stop@example.com', stopped_at: iso(now)}];
const out = Object.fromEntries(plan(clients, followups, {since, reviewUrl: 'https://g.page/r/x', now}).map(x => [x.email, x]));
assert.deepEqual(Object.keys(out).sort(), ['done@example.com', 'intake@example.com', 'looked@example.com', 'new@example.com']);
assert.equal(out['new@example.com'].step, 'd1');
assert.equal(out['new@example.com'].lang, 'es');
assert.equal(out['new@example.com'].service, 'china');
assert.equal(out['intake@example.com'].step, 'd7');
assert.equal(out['done@example.com'].step, 'review');
assert.equal(plan(clients, followups, {since, reviewUrl: '', now}).some(x => x.step === 'review'), false, 'no review request without a link');
assert.equal(plan(clients, followups, {since: null, now}).length, 0, 'off until switched on');
assert.equal(plan(clients, followups, {since: iso(now - DAY), reviewUrl: 'x', now}).filter(x => x.step !== 'review').length, 0, 'only prospects who arrived after switching on');

// Old prospects: one message, only once switched on, never to a client, an affiliate or someone in touch lately
const oldData = {...data, profiles: [...data.profiles, {id: 'u4', email: 'oldaff@example.com', created_at: iso(now - 40 * DAY)}, {id: 'u5', email: 'oldpaid@example.com', created_at: iso(now - 40 * DAY)},
  {id: 'u6', email: 'oldtalk@example.com', created_at: iso(now - 40 * DAY)}, {id: 'u7', email: 'me@luminoscorp.com', created_at: iso(now - 40 * DAY)}, {id: 'u8', email: 'recent@example.com', whatsapp: '+33 6 11 22 33 44', created_at: iso(now - 25 * DAY)}],
  affiliates: [...data.affiliates, {id: 'a4', user_id: 'u4', joined_at: iso(now - 40 * DAY), clicks: 5}], enquiries: [...data.enquiries, {email: 'oldtalk@example.com', created_at: iso(now - 3 * DAY)}]};
const oldClients = M.buildClients(oldData, [...payments, {stripe_session_id: 's2', email: 'oldpaid@example.com', amount_paid: 149000, plan: 'formation-1', recorded_at: iso(now - 39 * DAY)}]);
const old = (rows, extra) => planOld(oldClients, rows, {since, enabled: iso(now), now, ...extra}).map(x => x.email);
assert.deepEqual(old([]), ['recent@example.com', 'old@example.com'], 'most recent first');
assert.equal(planOld(oldClients, [], {since, enabled: iso(now), now})[0].lang, 'fr', 'language from the phone number');
const arrived = at => planOld(M.buildClients({profiles: [{id: 'n1', email: 'nov@example.com', created_at: at}]}, []), [], {since, enabled: iso(now), now}).length;
assert.equal(arrived('2026-08-31T23:59:59Z'), 0, 'nobody from before 1 September');
assert.equal(arrived('2026-09-01T00:00:00Z'), 1, 'from 1 September on');
assert.deepEqual(old([], {enabled: null}), [], 'off until switched on');
assert.deepEqual(old([{email: 'recent@example.com', email_sent: {old: iso(now - 5 * DAY)}}, {email: 'old@example.com', unsubscribed_at: iso(now)}]), [], 'once each, never after unsubscribing');
assert.deepEqual(old(Array.from({length: 40}, (_, i) => ({email: i + '@x.com', email_sent: {old: iso(now - 3600000)}}))), [], '40 a day at most');
for (const [phone, lang] of [['+33612345678', 'fr'], ['0612345678', 'fr'], ['+212612345678', 'fr'], ['00225071234', 'fr'], ['+34600111222', 'es'], ['+8613800000000', 'zh'], ['+971501234567', null], ['+2348012345678', null], ['', null]]) assert.equal(F.phoneLang(phone), lang, phone);
for (const lang of ['en', 'fr', 'es', 'zh']) {
  const m = F.email('old', {lang, name: 'Ana', unsubscribeUrl: 'https://x/?action=unsubscribe'});
  assert.ok(m.html.includes('action=unsubscribe') && !/undefined|NaN/.test(m.html + m.text + m.subject + F.whatsappText('old', {lang})), 'old ' + lang);
}

// WhatsApp to-do
const settings = {since, reviewUrl: 'https://g.page/r/x'};
const todos = M.todos(clients, {...data, followupSettings: settings}, now);
const fu = todos.filter(t => t.type === 'followup');
assert.equal(fu.length, 1, 'only prospects with a phone number get a WhatsApp follow-up');
assert.equal(fu[0].client.key, 'new@example.com');
assert.equal(fu[0].step, 'd1');
assert.ok(!todos.some(t => t.type === 'enquiry' && t.client.key === 'new@example.com'), 'follow-up replaces the reply line');
const done = M.buildClients({...data, followups: [{email: 'new@example.com', whatsapp_sent: {d1: iso(now)}}]}, payments);
assert.equal(M.todos(done, {...data, followupSettings: settings}, now).filter(t => t.type === 'followup').length, 0, 'done once sent');
assert.deepEqual(M.activeAffiliates({affiliates: [{id: 1, user_id: 'a', joined_at: 'x'}, {id: 2, user_id: 'b', joined_at: 'x'}, {id: 3, user_id: 'c', joined_at: 'x'}, {id: 4, user_id: 'd', clicks: 9, joined_at: null}],
  referrals: [{affiliate_id: 2}], payoutInfo: [{user_id: 'c', stripe_account_id: 'acct'}]}).map(a => a.id), [2, 3]);
console.log('PASS: lead follow-ups (steps, texts in 4 languages, who gets what, WhatsApp to-do)');
