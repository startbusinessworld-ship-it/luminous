// The yearly payment of an offer: each new year becomes one renewal of the right company. No network. Run: node tests/yearly.cjs
const assert = require('node:assert/strict'), Module = require('node:module');
const subs = {}, recorded = [], updates = [];
const rows = {project_payments: [{email: 'a@x.io', claimed_by: 'U', dossier_id: 'D', company_name: 'Old Ltd', referral_code: 'ANA'}], dossiers: {company_name: 'New Ltd'}};
const query = table => { const q = {select: () => q, eq: () => q, order: () => q, limit: () => q, maybeSingle: () => q, then: done => Promise.resolve({data: rows[table], error: null}).then(done)}; return q; };
const stripe = {subscriptions: {
  async retrieve(id) { if (stripe.down) throw new Error('down'); if (!subs[id]) throw Object.assign(new Error('none'), {statusCode: 404}); return subs[id]; },
  async update(id, change) { updates.push([id, change]); }
}};
const load = Module._load;
Module._load = (name, ...rest) => name === 'stripe' ? () => stripe : name === '@supabase/supabase-js' ? {createClient: () => ({from: query})} : /\.\/project-payment$/.test(name) ? async s => { recorded.push(s); } : load(name, ...rest);
const Y = require('../lib/yearly.js');
const invoice = more => ({id: 'in_2', livemode: true, status: 'paid', amount_paid: 249000, currency: 'usd', billing_reason: 'subscription_cycle', subscription: 'sub_y', created: 1830000000, ...more});

(async () => {
  subs.sub_y = {status: 'active', current_period_end: 1830000000, metadata: {kind: 'yearly', plan: 'formation-complete', bookkeeping: 'yearly-30'}};
  subs.sub_m = {status: 'active', metadata: {kind: 'accounting', bookkeeping: 'monthly'}};
  // The first year comes from its checkout; tests, unpaid invoices and monthly accounting are not renewals.
  for (const more of [{billing_reason: 'subscription_create'}, {livemode: false}, {status: 'open'}, {amount_paid: 0}, {subscription: 'sub_m'}, {subscription: null}]) await Y.recordRenewal(stripe, invoice(more));
  assert.equal(recorded.length, 0);
  await Y.recordRenewal(stripe, invoice());
  const [{id, amount_total, customer_email, metadata: m}] = recorded;
  assert.deepEqual([id, amount_total, customer_email], ['in_2', 249000, 'a@x.io']);
  assert.deepEqual([m.plan, m.bookkeeping, m.user_id, m.dossier_id, m.company_name, m.referral_code, m.renewal_due], ['renewal', 'yearly-30', 'U', 'D', 'New Ltd', 'ANA', '2027-12-28']);

  // Running, stopped at the end of the year, refused by the bank, gone.
  assert.deepEqual(await Y.state('sub_y', true), {id: 'sub_y', ok: true, ends: null, next: '2027-12-28', url: null});
  subs.sub_y.cancel_at_period_end = true; assert.equal((await Y.state('sub_y')).ends, null, 'kept ten minutes'); assert.equal((await Y.state('sub_y', true)).ends, '2027-12-28');
  Object.assign(subs.sub_y, {status: 'past_due', latest_invoice: {status: 'open', hosted_invoice_url: 'https://invoice'}}); assert.equal((await Y.state('sub_y', true)).url, 'https://invoice');
  stripe.down = true; assert.equal((await Y.state('sub_new')).ok, true, 'Stripe unavailable'); stripe.down = false;
  assert.equal((await Y.state('sub_none')).ok, false);
  await Y.renew('sub_y', false); await Y.renew('sub_y', true); await assert.rejects(Y.renew('sub_none', false), {status: 409});
  assert.deepEqual(updates, [['sub_y', {cancel_at_period_end: true}], ['sub_y', {cancel_at_period_end: false}]]);
  console.log('Yearly offers: all passed');
})().catch(e => { console.error(e); process.exit(1); });
