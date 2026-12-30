// Accounting access: former monthly subscriptions (no longer sold) and yearly offers. No network, no real payment. Run: node tests/accounting-subscription.cjs
const assert = require('node:assert/strict'), Module = require('node:module');
const tables = {accounting_clients: [], project_payments: [], accounting_files: [{id: 'f1', user_id: 'A', status: 'read', uploaded_at: '2026-12-01T00:00:00Z'}], accounting_lines: [], accounting_months: [], profiles: [{id: 'A', email: 'a@x.co'}]};
class Query {
  constructor(name) { this.name = name; this.tests = []; }
  select() { return this; } order() { return this; } range() { return this; } limit() { return this; }
  update(row) { this.change = row; return this; }
  upsert(row) { const old = tables[this.name].find(r => r.user_id === row.user_id); if (old) Object.assign(old, row); else tables[this.name].push({enabled: false, ...row}); return this; }
  eq(k, v) { this.tests.push(r => r[k] === v); return this; }
  gte(k, v) { this.tests.push(r => r[k] >= v); return this; }
  neq(k, v) { this.tests.push(r => r[k] !== v); return this; }
  is(k, v) { this.tests.push(r => (r[k] ?? null) === v); return this; }
  in(k, v) { this.tests.push(r => v.includes(r[k])); return this; }
  not(k) { this.tests.push(r => r[k] != null); return this; }
  ilike(k, v) { this.tests.push(r => r[k]?.toLowerCase() === v.replace(/\\/g, '').toLowerCase()); return this; }
  maybeSingle() { this.one = true; return this; }
  then(done) { const rows = tables[this.name].filter(r => this.tests.every(t => t(r))); if (this.change) rows.forEach(r => Object.assign(r, this.change)); return Promise.resolve({data: this.one ? rows[0] ? {...rows[0]} : null : rows.map(r => ({...r})), error: null}).then(done); }
}
const users = {A: {id: 'A', email: 'a@x.co', email_confirmed_at: 'x'}, B: {id: 'B', email: 'B_1@x.co', email_confirmed_at: 'x'}, C: {id: 'C', email: 'c@x.co', email_confirmed_at: 'x'}};
const pages = {}, subs = {}, keys = {}, created = [];
const stripe = {
  checkout: {sessions: {
    async create(params, {idempotencyKey}) { if (keys[idempotencyKey]) return keys[idempotencyKey]; const id = 'cs_live_' + (created.length + 1); created.push(params); return keys[idempotencyKey] = pages[id] = {id, status: 'open', url: 'https://stripe/' + id, livemode: true, metadata: params.metadata}; },
    async retrieve(id) { return pages[id]; }
  }},
  subscriptions: {
    async retrieve(id) { if (stripe.down) throw new Error('down'); if (!subs[id]) throw Object.assign(new Error('none'), {statusCode: 404}); return subs[id]; },
    async update(id, o) { subs[id].cancel_at = o.cancel_at_period_end ? 1800000000 : null; return subs[id]; }
  }
};
const load = Module._load;
Module._load = (name, ...rest) => name === '@supabase/supabase-js' ? {createClient: () => ({from: t => new Query(t), auth: {getUser: async t => users[t] ? {data: {user: users[t]}} : {data: {}, error: {}}}})} : name === 'stripe' ? () => stripe : load(name, ...rest);
const X = require('../lib/accounting.js'), sendInvoice = require('../lib/accounting-invoice-email.js');
const call = (who, body) => new Promise(done => { const r = {code: 200, setHeader() {}, status(c) { this.code = c; return this; }, json(j) { done({code: this.code, ...j}); }, end() { done({code: this.code}); }}; X.clientApi({method: body ? 'POST' : 'GET', headers: {authorization: 'Bearer ' + who}, body}, r); });
const pay = (id, sub, status = 'active') => { subs[sub] = {id: sub, status, cancel_at: null}; Object.assign(pages[id], {status: 'complete', subscription: sub, url: null}); };

(async () => {
  // The monthly subscription is no longer sold.
  assert.deepEqual(await call('A'), {code: 200, access: false, pending: false, ended: false, unpaid: false});
  assert.equal((await call('zz', {do: 'subscribe'})).code, 401);
  assert.deepEqual(await call('A', {do: 'subscribe'}), {code: 410, error: 'closed'}); assert.equal(created.length, 0);

  // A page opened before that and paid since: a bank that takes its time, then access opens by itself.
  pages.cs_live_1 = {id: 'cs_live_1', livemode: true, metadata: {user_id: 'A'}}; tables.accounting_clients.push({user_id: 'A', enabled: false, stripe_checkout_id: 'cs_live_1'});
  pay('cs_live_1', 'sub_1', 'incomplete');
  assert.deepEqual(await call('A'), {code: 200, access: false, pending: true, ended: true, unpaid: false});
  assert.equal((await call('A', {do: 'subscribe'})).error, 'pending');
  subs.sub_1.status = 'active';
  let a = await call('A');
  assert.deepEqual([a.access, a.subscription, a.files.length], [true, {ends: null}, 1]); assert.ok(!('row' in a) && !('subs' in a));
  assert.equal((await call('A', {do: 'subscribe'})).error, 'subscribed');
  assert.equal((await call('B')).access, false, 'only the payer');

  // Stopped, resumed, stopped for good: closed, documents kept, and a new page can be opened.
  assert.equal((await call('B', {do: 'stop'})).code, 409);
  a = await call('A', {do: 'stop'}); assert.deepEqual([a.access, a.subscription.ends], [true, '2027-01-15']);
  assert.equal((await call('A', {do: 'resume'})).subscription.ends, null);
  stripe.down = true; assert.equal((await call('A')).access, true, 'Stripe unavailable'); stripe.down = false;
  subs.sub_1.status = 'canceled';
  a = await call('A'); assert.deepEqual([a.access, a.ended], [false, true]); assert.equal(tables.accounting_files.length, 1);
  assert.equal((await call('A', {do: 'upload'})).code, 403);
  assert.equal((await call('A', {do: 'subscribe'})).code, 410);
  // A month left unpaid can still be settled, on Stripe's own invoice.
  Object.assign(subs.sub_1, {status: 'unpaid', latest_invoice: {status: 'open', hosted_invoice_url: 'https://invoice'}});
  assert.equal((await call('A')).unpaid, true); assert.equal((await call('A', {do: 'subscribe'})).url, 'https://invoice');
  subs.sub_1.status = 'active'; assert.equal((await X.admin.list()).clients.find(c => c.user_id === 'A').subscribed, true);

  // Bought with a formation under the same address, before and after it is attached to the account.
  subs.sub_f = {id: 'sub_f', status: 'active'}; tables.project_payments.push({email: 'b_1@x.co', claimed_by: null, live_mode: true, accounting: 'monthly', stripe_subscription_id: 'sub_f'});
  assert.equal((await call('B', {do: 'subscribe'})).error, 'subscribed'); assert.equal((await call('C')).access, false);
  tables.project_payments[0].claimed_by = 'C'; assert.equal((await call('B')).access, false); assert.equal((await call('C')).access, true);

  // The Complete and Growth offers open the accounting while they run, and close it when they end.
  subs.sub_y = {id: 'sub_y', status: 'active', current_period_end: 1800000000}; tables.project_payments.push({claimed_by: 'B', live_mode: true, plan: 'formation-complete', accounting: 'yearly-30', stripe_subscription_id: 'sub_y'});
  a = await call('B'); assert.deepEqual([a.access, a.subscription], [true, null]);
  subs.sub_y.status = 'canceled'; assert.equal((await call('B')).access, false);

  // Invoice email: first and following months, but not the first month sold with a formation.
  const sent = []; global.fetch = async (_, o) => { sent.push(JSON.parse(o.body).to); return {ok: true}; };
  const invoice = (billing_reason, subscription) => ({id: 'in', livemode: true, status: 'paid', amount_paid: 9900, billing_reason, subscription, customer_email: subscription, invoice_pdf: 'https://pdf'});
  subs.alone = {metadata: {kind: 'accounting', bookkeeping: 'monthly'}}; subs.bundle = {metadata: {bookkeeping: 'monthly', formation_plan: 'formation-1'}}; subs.other = {metadata: {}};
  for (const s of ['alone', 'bundle', 'other']) for (const r of ['subscription_create', 'subscription_cycle', 'manual']) await sendInvoice(stripe, invoice(r, s));
  assert.deepEqual(sent, ['alone', 'alone', 'bundle']);
  console.log('Accounting subscription: all passed');
})().catch(e => { console.error(e); process.exit(1); });
