// Several companies per client, renewal dates, renewal emails and the client API (lib/companies.js) with fake services.
const assert = require('node:assert/strict');
const Module = require('node:module');
const M = require('../admin-model.js');
const F = require('../followup-texts.js');
const DAY = 86400000, now = Date.now(), iso = t => new Date(t).toISOString(), day = t => iso(t).slice(0, 10);
const U1 = '11111111-1111-4111-8111-111111111111', U2 = '22222222-2222-4222-8222-222222222222';
const A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', B = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', C = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const inMonths = n => M.addMonths(now, n);
const build = d => M.buildClients({profiles: [{id: U1, email: 'a@x.io', full_name: 'Ana'}], ...d}, d.payments)[0];

// Dates: never outside the month.
assert.equal(day(M.addMonths(Date.UTC(2027, 4, 31), -3)), '2027-02-28');

// Two companies, each with its own date and documents; what is in doubt goes to nobody.
let c = build({
  dossiers: [{id: A, user_id: U1, company_name: 'Alpha Ltd', status: 'completed', order_date: iso(now - 300 * DAY), renewal_date: day(inMonths(2))},
    {id: B, user_id: U1, company_name: 'Beta Ltd', status: 'completed', order_date: iso(now - 100 * DAY), incorporation_date: day(now - 90 * DAY)}],
  documents: [{id: 'd1', user_id: U1, dossier_id: A, type: 'passport', uploaded_at: iso(now)}, {id: 'd2', user_id: U1, dossier_id: null, type: 'passport', uploaded_at: iso(now)}],
  official: [{id: 'o1', user_id: U1, dossier_id: B, doc_type: 'certificate', created_at: iso(now)}], payments: []});
assert.deepEqual(c.companies.map(x => [x.name, x.documents.length, x.official.length, M.renewalStatus(x).phase]), [['Alpha Ltd', 1, 0, 'open'], ['Beta Ltd', 0, 1, 'later']]);
assert.deepEqual(c.unassigned.map(d => d.id), ['d2']);
assert.equal(M.pipelineItems([c]).length, 2);
// A creation just started is not shown as a company.
assert.equal(build({dossiers: [{id: A, user_id: U1, company_name: 'Alpha Ltd', status: 'completed', order_date: iso(now)}, {id: B, user_id: U1, status: 'pending', order_date: iso(now)}], payments: []}).companies.length, 1);

// Phases around the date, and an early payment that keeps the anniversary.
const phase = due => M.renewalStatus({renewalAt: due}, now).phase;
assert.deepEqual([inMonths(4), inMonths(2), now - 10 * DAY, now - 120 * DAY, null].map(phase), ['later', 'open', 'late', 'expired', 'unknown']);
const due = inMonths(2);
c = build({dossiers: [{id: A, user_id: U1, status: 'completed', order_date: iso(now - 300 * DAY), incorporation_date: day(M.addMonths(due, -12))}],
  payments: [{stripe_session_id: 'cs_1', email: 'a@x.io', plan: 'renewal', amount_paid: 99000, recorded_at: iso(now), live_mode: true, claimed_by: U1}]});
assert.equal(M.renewalStatus(c.companies[0]).phase, 'paid');
assert.equal(day(c.companies[0].renewalAt), day(M.addMonths(due, 12)));

// Emails: 3 months, then 1 month, each once; nothing when paid, archived or in doubt.
const x = {client: {key: 'a@x.io'}, id: A, stage: 'completed', service: 'hong_kong', renewalAt: due};
assert.equal(M.renewalEmail(x, null, now), 'm3');
assert.equal(M.renewalEmail(x, {emails: {m3: iso(now)}}, now), null);
assert.equal(M.renewalEmail(x, {emails: {m3: iso(now)}}, due - 20 * DAY), 'm1');
assert.equal(M.renewalEmail(x, {emails: {m1: iso(now)}}, due - 10 * DAY), null);
for (const bad of [{unsure: true}, {stage: 'lost'}, {service: 'china_visa'}, {client: {key: 'a', archived: true}}, {renewalPaid: {at: now, covers: due}}, {renewalAt: null}])
  assert.equal(M.renewalEmail({...x, ...bad}, null, now), null, JSON.stringify(bad));
for (const lang of ['en', 'fr', 'es', 'zh']) for (const china of [false, true]) {
  const mail = F.renewalEmail({lang, name: 'Ana', company: '<b>Alpha</b> Ltd', due, estimated: true, china, address: 'a@x.io'});
  assert.ok(mail.subject.includes('Alpha') && mail.html.includes('&lt;b&gt;Alpha') && !/undefined|\$|USD|990|1.?490/.test(mail.text), lang);
  assert.equal(mail.html.includes('/dashboard?tab=renewal'), !china);
}

// Dates start from the payment, whatever the price; refunded orders do not count.
const yearAgo = M.addMonths(now, -11), pay = (id, more) => ({stripe_session_id: id, email: 'z@x.io', recorded_at: iso(yearAgo), amount_paid: 120000, currency: 'eur', ...more});
const guest = payments => M.buildClients({}, payments)[0];
c = guest([pay('cs_a', {plan: 'formation-1'})]); // paid by link, no account
assert.deepEqual([c.companies.length, day(c.companies[0].renewalAt), M.renewalEmail(c.companies[0], null, now - DAY)], [1, day(M.addMonths(yearAgo, 12)), 'm3']);
c = guest([pay('cs_a', {plan: 'formation-1'}), pay('cs_b', {plan: 'formation-1', recorded_at: iso(now)})]); // two formations: the first one counts
assert.deepEqual([c.companies.length, day(c.companies[0].renewalAt), c.companies[0].several, !!c.companies[0].unsure], [1, day(M.addMonths(yearAgo, 12)), true, false]);
assert.equal(guest([pay('cs_a', {plan: 'formation-1', refunded: true})]).companies.length, 0);
c = guest([pay('cs_a', {plan: 'formation-1', refunded: true}), pay('cs_b', {plan: 'formation-1', recorded_at: iso(now)})]);
assert.deepEqual([c.companies.length, M.renewalStatus(c.companies[0]).phase, c.companies[0].several], [1, 'later', false]);
c = build({dossiers: [{id: A, user_id: U1, company_name: 'Alpha Ltd', status: 'completed', order_date: iso(yearAgo), amount_paid: 149000, stripe_session_id: 'cs_a'}], payments: [pay('cs_a', {email: 'a@x.io', plan: 'formation-1', refunded: true})]});
assert.equal(c.companies[0].renewalAt, null);

// ---------- Client API ----------
const tables = {};
const sessions = [], recorded = [];
const query = table => {
  const q = {filters: []};
  const rows = () => (tables[table] ||= []).filter(r => q.filters.every(([k, v]) => (r[k] ?? null) === v));
  const run = () => {
    if (q.insert) { tables[table] ||= []; tables[table].push({id: 'n' + tables[table].length, ...q.insert}); return {data: null, error: null}; }
    if (q.update) { rows().forEach(r => Object.assign(r, q.update)); return {data: null, error: null}; }
    return {data: q.one ? rows()[0] || null : rows(), error: null};
  };
  const api = {select: () => api, order: () => api, eq: (k, v) => (q.filters.push([k, v]), api), is: (k, v) => (q.filters.push([k, v]), api),
    insert: v => (q.insert = v, api), update: v => (q.update = v, api), maybeSingle: () => (q.one = true, api), then: (ok, no) => Promise.resolve(run()).then(ok, no)};
  return api;
};
const sub = {status: 'active', current_period_end: 1830000000, cancel_at_period_end: false};
const users = {t1: {id: U1, email: 'a@x.io', email_confirmed_at: 'x'}, t2: {id: U2, email: 'b@x.io', email_confirmed_at: 'x'}, t3: {id: U2, email: 'b@x.io'}};
const real = Module._load;
Module._load = function (name, ...rest) {
  if (name === '@supabase/supabase-js') return {createClient: () => ({from: query, auth: {getUser: async t => users[t] ? {data: {user: users[t]}} : {data: {}, error: {}}}})};
  if (name === 'stripe') return () => ({checkout: {sessions: {
    create: async (params, options) => (sessions.push({params, options}), {url: 'https://checkout.stripe.com/x'}),
    retrieve: async id => ({id, payment_status: 'paid', metadata: {user_id: U1, plan: 'renewal'}})}},
    subscriptions: {retrieve: async () => sub, update: async (id, change) => Object.assign(sub, change)}});
  if (/site-payments$/.test(name)) return async (_, who) => ({payments: (tables.payments || []).filter(p => p.email === who.email)});
  if (/\.\/project-payment$/.test(name)) return async s => recorded.push(s.id);
  if (/\.\/referral$/.test(name)) return {checkoutCode: async code => code || null};
  return real.call(this, name, ...rest);
};
process.env.STRIPE_SECRET_KEY = 'sk_test_x';
const {clientApi} = require('../lib/companies.js');
async function call(token, body) {
  const res = {code: 200, setHeader() {}, status(n) { this.code = n; return this; }, end() { return this; }, json(v) { this.body = v; return this; }};
  await clientApi({method: body ? 'POST' : 'GET', headers: token ? {authorization: 'Bearer ' + token} : {}, body}, res);
  return res;
}
(async () => {
  Object.assign(tables, {
    profiles: [{id: U1, email: 'a@x.io'}, {id: U2, email: 'b@x.io'}],
    dossiers: [{id: A, user_id: U1, company_name: 'Alpha Ltd', status: 'completed', order_date: iso(now - 300 * DAY), renewal_date: day(due)},
      {id: B, user_id: U1, company_name: 'Shenzhen Beta', service: 'china', status: 'completed', order_date: iso(now - 300 * DAY), renewal_date: day(due)},
      {id: C, user_id: U2, company_name: 'Other Ltd', status: 'completed', order_date: iso(now - 300 * DAY), renewal_date: day(inMonths(6))}],
    documents: [{id: 'd9', user_id: U2, dossier_id: C, type: 'passport', file_name: 'secret.jpg', uploaded_at: iso(now)}],
    payments: [{email: 'a@x.io', plan: 'formation-1', stripe_session_id: 'cs_f', dossier_id: A, recorded_at: iso(now - 300 * DAY), amount_paid: 149000, referral_code: 'ana1'}]
  });
  assert.equal((await call()).code, 401);
  assert.equal((await call('t3')).code, 401); // email not confirmed
  let r = await call('t1');
  assert.deepEqual(r.body.companies.map(y => y.name), ['Alpha Ltd', 'Shenzhen Beta']);
  assert.ok(!JSON.stringify(r.body).includes('Other') && !JSON.stringify(r.body).includes('secret'));
  assert.equal(r.body.companies[0].renewal.price, 1490);
  assert.equal(r.body.companies[1].renewal.price, null);
  // Payment: own company, Hong Kong, open only.
  r = await call('t1', {do: 'pay', company: A, lang: 'fr'});
  assert.equal(r.body.url, 'https://checkout.stripe.com/x');
  const {params, options} = sessions[0];
  assert.equal(params.line_items[0].price_data.unit_amount, 149000);
  assert.equal(params.metadata.plan, 'renewal'); // same amount as a formation: the plan tells them apart
  assert.deepEqual([params.metadata.dossier_id, params.metadata.renewal_due, params.metadata.user_id, params.metadata.referral_code], [A, day(due), U1, 'ana1']);
  await call('t1', {do: 'pay', company: A, lang: 'fr'});
  assert.equal(sessions[1].options.idempotencyKey, options.idempotencyKey); // a second click is the same payment
  assert.equal((await call('t1', {do: 'pay', company: B})).code, 409); // China: on quote
  assert.equal((await call('t1', {do: 'pay', company: C})).code, 400); // someone else's company
  assert.equal((await call('t2', {do: 'pay', company: C})).code, 409); // too early
  assert.equal((await call('t1', {do: 'constructor', company: A})).code, 400);
  assert.equal(sessions.length, 2);
  // Documents: all three are needed, then the file is saved once.
  assert.equal((await call('t1', {do: 'submit', company: A})).code, 400);
  for (const type of ['renewal_passport', 'renewal_selfie', 'renewal_address_proof']) tables.documents.push({id: type, user_id: U1, dossier_id: A, type, uploaded_at: iso(now)});
  r = await call('t1', {do: 'submit', company: A, changes: 'New address'});
  assert.equal(r.code, 200, JSON.stringify(r.body));
  assert.equal(r.body.companies[0].renewal.changes, 'New address');
  await call('t1', {do: 'submit', company: A, changes: 'Other'});
  assert.equal(tables.renewals.length, 1);
  // Return from Stripe: only one's own payment is recorded.
  assert.equal((await call('t1', {do: 'confirm', session_id: 'cs_test_1'})).code, 200);
  assert.equal((await call('t2', {do: 'confirm', session_id: 'cs_test_1'})).code, 404);
  assert.deepEqual(recorded, ['cs_test_1']);
  // Paid: nothing left to pay.
  tables.payments.push({email: 'a@x.io', plan: 'renewal', stripe_session_id: 'cs_r', dossier_id: A, recorded_at: iso(now), amount_paid: 149000});
  r = await call('t1');
  assert.equal(r.body.companies[0].renewal.phase, 'paid');
  assert.equal((await call('t1', {do: 'pay', company: A})).code, 409);
  // An offer taken every year: nothing to pay by hand, and the client can stop it and take it up again.
  tables.payments[0] = {...tables.payments[0], plan: 'formation-complete', accounting: 'yearly-30', stripe_subscription_id: 'sub_y'}; tables.payments.pop();
  r = (await call('t1')).body.companies[0].renewal;
  assert.deepEqual([r.price, r.bookkeeping, r.auto], [2490, 'yearly-30', {on: true, ends: null, charge: '2027-12-28', url: null}]);
  assert.equal((await call('t1', {do: 'pay', company: A})).code, 409);
  r = (await call('t1', {do: 'stop_renewal', company: A})).body.companies[0].renewal;
  assert.deepEqual([r.auto.on, r.auto.ends], [false, '2027-12-28']);
  assert.equal((await call('t2', {do: 'resume_renewal', company: A})).code, 400); // someone else's company
  assert.equal((await call('t1', {do: 'resume_renewal', company: A})).body.companies[0].renewal.auto.on, true);
  assert.equal((await call('t1', {do: 'stop_renewal', company: B})).code, 409); // no yearly payment
  // The four languages have the same texts.
  const {T} = require('../client-companies.js');
  const shape = o => JSON.stringify(Object.keys(o).sort().map(k => [k, Array.isArray(o[k]) ? o[k].length : o[k] && typeof o[k] === 'object' ? Object.keys(o[k]).sort() : typeof o[k]]));
  for (const l of ['fr', 'es', 'zh']) assert.equal(shape(T[l]), shape(T.en), l);
  console.log('PASS: companies (one per dossier, dates, emails, client API isolation, payment, documents, 4 languages)');
})().catch(e => { console.error(e); process.exit(1); });
