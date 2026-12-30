// A company file opens only once it is paid: client API, payment made in the client space, access given by the team.
const assert = require('node:assert/strict');
const Module = require('node:module');
const DAY = 86400000, now = Date.now(), iso = t => new Date(t).toISOString();
const U = '11111111-1111-4111-8111-111111111111', OTHER = '22222222-2222-4222-8222-222222222222';
const D = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', E = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
let login = {id: U, email: 'a@x.io', email_confirmed_at: 'x'}, tables, sessions, paidSession, n = 0;

const query = table => {
  const q = {filters: []}, rows = () => (tables[table] ||= []).filter(r => q.filters.every(f => f(r)));
  const run = () => {
    if (q.insert) {
      if (q.insert.id && tables[table]?.some(r => r.id === q.insert.id)) return {data: null, error: {code: '23505', message: 'duplicate'}};
      const row = {id: 'new' + ++n, ...q.insert}; (tables[table] ||= []).push(row); return {data: q.one ? row : [row], error: null};
    }
    if (q.upsert) { const list = tables[table] ||= []; if (list.some(r => r.stripe_session_id === q.upsert.stripe_session_id)) return {data: [], error: null}; list.push({recorded_at: iso(now), ...q.upsert}); return {data: [q.upsert], error: null}; }
    const hit = rows();
    if (q.update) hit.forEach(r => Object.assign(r, q.update));
    return {data: q.one ? hit[0] || null : hit, error: null};
  };
  const filter = f => (q.filters.push(f), api);
  const api = {select: () => api, order: () => api, like: (k, v) => filter(r => String(r[k]).startsWith(v.slice(0, -1))), ilike: (k, v) => filter(r => String(r[k]).toLowerCase() === v), eq: (k, v) => filter(r => (r[k] ?? null) === v), is: (k, v) => filter(r => (r[k] ?? null) === v), gte: (k, v) => filter(r => r[k] >= v),
    insert: v => (q.insert = v, api), update: v => (q.update = v, api), upsert: v => (q.upsert = v, api), maybeSingle: () => (q.one = true, api), single: () => (q.one = true, api),
    then: (ok, no) => Promise.resolve(run()).then(ok, no)};
  return api;
};
const real = Module._load;
Module._load = function (name, ...rest) {
  if (name === '@supabase/supabase-js') return {createClient: () => ({from: query, rpc: async (name, a) => ({data: name === 'luminos_needs_password' || (tables.project_payments || []).some(p => p.claimed_by === a.customer_id)}), auth: {getUser: async () => ({data: {user: login}})}})};
  if (name === 'stripe') return () => ({checkout: {sessions: {create: async (params, options) => (sessions.push({params, options}), {url: 'https://checkout.stripe.com/x'}), retrieve: async id => { if (!paidSession || (paidSession.id !== id)) throw Object.assign(Error('none'), {code: 'resource_missing'}); return paidSession; }}}});
  if (/site-payments$/.test(name)) return async (db, client) => ({payments: (tables.project_payments || []).concat(tables.links || []).filter(p => !p.claimed_by || p.claimed_by === login.id).filter(p => p.email === (client?.email || login.email) || p.claimed_by === login.id).map(p => ({...p}))});
  if (/\.\/access-email$/.test(name)) return async () => {};
  if (/\.\/referral$/.test(name)) return {checkoutCode: async code => code || null, recordPaidReferral: async () => {}};
  return real.call(this, name, ...rest);
};
process.env.STRIPE_SECRET_KEY = 'sk_live_x';
const {clientApi} = require('../lib/companies.js');
const admin = require('../lib/admin-crm.js');
async function call(body) {
  const res = {code: 200, setHeader() {}, status(c) { this.code = c; return this; }, end() { return this; }, json(v) { this.body = v; return this; }};
  await clientApi({method: body ? 'POST' : 'GET', headers: {authorization: 'Bearer t'}, body}, res);
  return res;
}
const reset = data => { tables = {profiles: [{id: U, email: 'a@x.io', full_name: 'Ana'}], ...data}; sessions = []; };
const fields = {company_name: 'A Ltd', company_name_2: 'B Ltd', company_name_3: 'C Ltd', business_activity: 'Trade'};
const send = () => call({do: 'send_creation', fields});
const pay = (id, more) => ({stripe_session_id: id, email: 'a@x.io', plan: 'formation-1', amount_paid: 149000, recorded_at: iso(now - 5 * DAY), ...more});

(async () => {
  // Signed in with Google, nothing paid: nothing opens, nothing is saved, even when calling the server directly.
  reset({});
  let r = await call();
  assert.deepEqual([r.body.creation.state, r.body.creation.prices], ['locked', {'formation-1': 1490, 'formation-complete': 2490, 'formation-growth': 4990}]);
  assert.deepEqual([(await call({do: 'start'})).code, (await send()).code, (tables.dossiers || []).length], [409, 409, 0]);
  // Started before, never paid: still to pay, and what was sent is kept.
  reset({dossiers: [{id: D, user_id: U, status: 'pending', order_date: iso(now)}], documents: [{id: 'x', user_id: U, dossier_id: D, type: 'passport', uploaded_at: iso(now)}]});
  r = await call();
  assert.deepEqual([r.body.creation.state, r.body.creation.received, (await send()).code], ['locked', ['passport'], 409]);
  // Other orders never open a company.
  for (const more of [{plan: 'renewal'}, {plan: 'accounting'}, {plan: null}, {refunded: true}, {recorded_at: iso(now - 200 * DAY)}, {email: 'b@x.io', claimed_by: OTHER}]) {
    reset({project_payments: [pay('cs_live_z', more)]});
    assert.equal((await send()).code, 409, JSON.stringify(more));
  }

  // Paid by a Stripe link, no file yet: one payment, one company, and the documents already sent follow.
  reset({links: [pay('cs_live_a')], documents: [{id: 'x', user_id: U, dossier_id: null, type: 'passport', uploaded_at: iso(now - DAY)}, {id: 'y', user_id: U, dossier_id: null, type: 'selfie', uploaded_at: iso(now - 90 * DAY)}]});
  r = await call();
  assert.deepEqual([r.body.creation.state, r.body.creation.id, r.body.creation.received], ['open', null, ['passport']]);
  await Promise.all([call({do: 'start'}), call({do: 'start'}), call({do: 'start'})]);
  assert.deepEqual([tables.dossiers.length, tables.dossiers[0].status, tables.dossiers[0].amount_paid], [1, 'payment_confirmed', 149000]);
  assert.deepEqual(tables.documents.map(d => d.dossier_id), [tables.dossiers[0].id, null]);
  r = await send();
  assert.deepEqual([r.code, r.body.creation.state, r.body.creation.waiting, tables.dossiers.length, tables.dossiers[0].company_name, tables.dossiers[0].status], [200, 'locked', null, 1, 'A Ltd', 'docs_submitted']);
  assert.equal(tables.notifications.length, 1);
  assert.equal((await send()).code, 409); // a second company is a second payment
  assert.equal((await call({do: 'send_creation', fields: {...fields, company_name_3: ' '}})).code, 400);
  // Paid on the site, the file opened by the payment, or a file started before paying.
  reset({dossiers: [{id: D, user_id: U, status: 'payment_confirmed', product_type: 'creation', amount_paid: 149000, stripe_session_id: 'cs_live_a', order_date: iso(now)}], project_payments: [pay('cs_live_a', {claimed_by: U})]});
  assert.deepEqual([(await call()).body.creation.id, (await send()).code, tables.dossiers.length], [D, 200, 1]);
  reset({dossiers: [{id: D, user_id: U, status: 'pending', order_date: iso(now)}], project_payments: [pay('cs_live_a')]});
  await send();
  assert.deepEqual([tables.dossiers.length, tables.dossiers[0].stripe_session_id, tables.project_payments[0].claimed_by, tables.project_payments[0].dossier_id], [1, 'cs_live_a', U, D]);

  // Paying from the client space.
  reset({});
  assert.equal((await call({do: 'pay_creation', plan: 'formation-2'})).code, 400);
  r = await call({do: 'pay_creation', plan: 'formation-complete', lang: 'fr', ref: 'ANA'});
  assert.equal(r.body.url, 'https://checkout.stripe.com/x');
  const {params} = sessions[0];
  assert.deepEqual([params.line_items[0].price_data.unit_amount, params.metadata.plan, params.metadata.user_id, params.metadata.referral_code, params.metadata.dossier_id], [249000, 'formation-complete', U, 'ANA', undefined]);
  // One payment a year, taken again by itself, recognised by lib/yearly.js.
  assert.deepEqual([params.mode, params.line_items[0].price_data.recurring, params.subscription_data.metadata], ['subscription', {interval: 'year'}, {kind: 'yearly', plan: 'formation-complete', bookkeeping: 'yearly-30', referral_code: 'ANA'}]);
  paidSession = {id: 'cs_live_p', payment_status: 'paid', livemode: true, amount_total: 249000, currency: 'usd', customer_email: 'a@x.io', metadata: params.metadata};
  r = await call({do: 'confirm', session_id: 'cs_live_p'});
  assert.deepEqual([r.body.creation.state, tables.dossiers.length, r.body.creation.id], ['open', 1, tables.dossiers[0].id]);
  await call({do: 'confirm', session_id: 'cs_live_p'}); // the webhook after the return page
  assert.equal(tables.dossiers.length, 1);
  assert.equal((await call({do: 'pay_creation', plan: 'formation-1'})).code, 409); // already open
  await send();
  await call({do: 'pay_creation', plan: 'formation-complete', lang: 'fr', ref: 'ANA'});
  assert.notEqual(sessions[1].options.idempotencyKey, sessions[0].options.idempotencyKey); // next company, new payment page
  // Someone else's payment is never confirmed here.
  paidSession = {...paidSession, id: 'cs_live_q', metadata: {...params.metadata, user_id: OTHER}};
  assert.equal((await call({do: 'confirm', session_id: 'cs_live_q'})).code, 404);

  // A file already sent without payment: paying it settles this one and opens nothing else.
  reset({dossiers: [{id: D, user_id: U, status: 'docs_submitted', company_name: 'Late Ltd', order_date: iso(now)}]});
  r = await call();
  assert.deepEqual([r.body.creation.state, r.body.creation.waiting], ['locked', {id: D, name: 'Late Ltd'}]);
  assert.equal((await call({do: 'pay_creation', plan: 'formation-1', company: E})).code, 409);
  await call({do: 'pay_creation', plan: 'formation-1', company: D});
  paidSession = {id: 'cs_live_w', payment_status: 'paid', livemode: true, amount_total: 149000, currency: 'usd', customer_email: 'a@x.io', metadata: sessions[0].params.metadata};
  r = await call({do: 'confirm', session_id: 'cs_live_w'});
  assert.deepEqual([r.body.creation.state, r.body.creation.waiting, tables.dossiers.length, tables.dossiers[0].status, tables.dossiers[0].amount_paid], ['locked', null, 1, 'docs_submitted', 149000]);

  // The site's funnel: a short form, Stripe, then an account. The order of the return page follows the account that signs in.
  const access = async body => { const res = {code: 200, setHeader() {}, status(c) { this.code = c; return this; }, end() { return this; }, json(v) { this.body = v; return this; }};
    await require('../api/project-access.js')({method: 'POST', headers: {authorization: 'Bearer t'}, body}, res); return res.body || res.code; };
  const funnel = more => ({id: 'cs_live_f', status: 'complete', payment_status: 'paid', livemode: true, amount_total: 149000, currency: 'usd', customer_details: {email: 'pay@x.io'}, metadata: {plan: 'formation-1', activity: 'Trade', bookkeeping: 'none'}, payment_intent: {status: 'succeeded', latest_charge: {refunded: false}}, ...more});
  const back = () => call({do: 'confirm', session_id: 'cs_live_f'});
  // Google account with another address: straight to the form, and the order cannot serve a second account.
  reset({}); paidSession = funnel();
  assert.equal((await call()).body.creation.state, 'locked');
  r = await back();
  assert.deepEqual([r.code, r.body.creation.state, tables.project_payments[0].claimed_by], [200, 'open', U]);
  assert.equal((await back()).code, 200); // same person, page reloaded
  assert.deepEqual([(await send()).code, (await back()).body.creation.state], [200, 'locked']); // never a second company
  login = {id: OTHER, email: 'b@x.io', email_confirmed_at: 'x'};
  r = await back();
  assert.deepEqual([r.code, r.body.error, (await access({session_id: 'cs_live_f'})).elsewhere], [409, 'claimed', true]);
  login = {id: U, email: 'a@x.io', email_confirmed_at: 'x'};
  // Two accounts at the same time: only one gets it.
  reset({}); await Promise.all([back(), back()]);
  assert.equal(tables.project_payments.length, 1);
  // Confirmed a little later: wait, then open. A failed, abandoned or refunded order is never waited for.
  reset({}); paidSession = funnel({payment_status: 'unpaid', payment_intent: {status: 'processing'}});
  r = await back();
  assert.deepEqual([r.body.pending, r.body.creation.state, (await access({session_id: 'cs_live_f'})).pending], [true, 'locked', true]);
  paidSession = funnel(); assert.equal((await back()).body.creation.state, 'open');
  for (const more of [{payment_status: 'unpaid', payment_intent: {status: 'requires_payment_method'}}, {payment_status: 'unpaid', status: 'open', payment_intent: null}, {payment_intent: {status: 'succeeded', latest_charge: {refunded: true}}}, {metadata: {plan: 'accounting'}}, {metadata: {}}]) {
    reset({}); paidSession = funnel(more);
    assert.deepEqual([(await back()).code, (await call()).body.creation.state], [404, 'locked'], JSON.stringify(more));
  }
  assert.equal((await call({do: 'confirm', session_id: 'x'})).code, 400);
  // Existing client: a company in progress, set up without an order on the site, does not swallow the new payment.
  reset({dossiers: [{id: D, user_id: U, status: 'completed', company_name: 'Old Ltd', order_date: iso(now - 200 * DAY)}]}); paidSession = funnel();
  assert.equal((await back()).body.creation.state, 'open');
  // Same address as the payment, account just created from the code: found without the order of the return page.
  reset({project_payments: [pay('cs_live_g', {live_mode: true, claimed_by: null})]});
  assert.deepEqual(await access(), {paid: true, needsPassword: true});
  assert.equal(tables.project_payments[0].claimed_by, U);
  assert.equal((await call()).body.creation.state, 'open');
  login.app_metadata = {providers: ['google']};
  assert.deepEqual(await access(), {paid: true, needsPassword: false}); // Google: no password to create
  reset({links: [pay('cs_live_h')]});
  assert.equal((await access()).paid, true); // paid by a Stripe link
  // Stripe link with another address, when Stripe sends the order back.
  reset({links: [pay('cs_live_f', {email: 'pay@x.io'})]}); paidSession = funnel({metadata: {}});
  assert.deepEqual([(await back()).body.creation.state, tables.project_payments[0].plan], ['open', 'formation-1']);
  reset({});
  assert.deepEqual(await access(), {paid: false});

  // The team opens the access: bank transfer or another email address.
  const act = body => admin.actions.open_creation({user_id: U, email: 'a@x.io', amount: 1490, reason: 'Virement', author: 'Lina', ...body});
  reset({});
  await assert.rejects(act({amount: 0}));
  await act({});
  assert.deepEqual([(await call()).body.creation.state, tables.crm_notes.length], ['open', 1]);
  await assert.rejects(act({})); // one at a time
  assert.deepEqual([(await send()).code, (await call()).body.creation.waiting, tables.dossiers.length], [200, null, 1]);
  reset({dossiers: [{id: D, user_id: U, status: 'docs_submitted', company_name: 'Late Ltd', order_date: iso(now)}, {id: E, user_id: OTHER, status: 'docs_submitted', order_date: iso(now)}]});
  await assert.rejects(act({dossier_id: E}));
  await act({dossier_id: D});
  assert.deepEqual([(await call()).body.creation.waiting, tables.dossiers[1].amount_paid], [null, undefined]);
  console.log('PASS: creation (payment first, one payment per company, links, transfers, refunds, unpaid files, team access)');
})().catch(e => { console.error(e); process.exit(1); });
