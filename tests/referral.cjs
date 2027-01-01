// Affiliate links from the click to the payout (api/track, api/affiliate, lib/referral, project-payment, admin) with a fake database and a fake Stripe.
const assert = require('node:assert/strict');
const Module = require('node:module');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const {runInNewContext} = require('node:vm');

const tables = {}, transfers = [];
let seq = 0;
const uuid = () => '00000000-0000-4000-8000-' + String(++seq).padStart(12, '0');
const pattern = p => new RegExp('^' + p.replace(/\\([\\%_])|[%_]|[^\w\s%]/g, (m, e) => e ? '\\x' + e.charCodeAt(0).toString(16) : m === '%' ? '.*' : m === '_' ? '.' : '\\' + m) + '$', 'i');
function query(name) {
  const rows = tables[name] || (tables[name] = []), tests = [];
  let act = 'select', value, options = {}, one, max = Infinity, sort;
  const run = () => {
    const hit = () => rows.filter(r => tests.every(t => t(r)));
    let out;
    if (act === 'select') { out = hit(); if (sort) out.sort((a, b) => String(b[sort] || '').localeCompare(String(a[sort] || ''))); out = out.slice(0, max); }
    if (act === 'update') { out = hit(); out.forEach(r => Object.assign(r, value)); }
    if (act === 'insert') {
      if (options.onConflict === 'key') { const old = rows.find(r => r.key === value.key); if (old) { Object.assign(old, value); return {data: [old], error: null}; } }
      const clash = value.stripe_session_id && rows.some(r => r.stripe_session_id === value.stripe_session_id) || name === 'affiliates' && rows.some(r => r.user_id === value.user_id);
      if (clash) { if (!options.ignoreDuplicates) return {data: null, error: {code: '23505'}}; out = []; }
      else { out = [{id: uuid(), created_at: new Date().toISOString(), ...value}]; rows.push(...out); }
    }
    if (one) return one === 'single' && out.length !== 1 ? {data: null, error: {code: 'PGRST116'}} : {data: out[0] || null, error: null};
    return {data: out.map(r => ({...r})), error: null};
  };
  const q = {
    select: () => q, insert: v => (act = 'insert', value = v, q), upsert: (v, o) => (act = 'insert', value = v, options = o, q), update: v => (act = 'update', value = v, q),
    eq: (k, v) => (tests.push(r => r[k] === v), q), neq: (k, v) => (tests.push(r => r[k] !== v), q), is: (k, v) => (tests.push(r => (r[k] ?? null) === v), q),
    in: (k, v) => (tests.push(r => v.includes(r[k])), q), like: (k, v) => (tests.push(r => pattern(v).test(r[k] || '')), q), ilike: (k, v) => (tests.push(r => pattern(v).test(r[k] || '')), q),
    gte: (k, v) => (tests.push(r => r[k] >= v), q), order: k => (sort = k, q), limit: n => (max = n, q),
    single: () => (one = 'single', q), maybeSingle: () => (one = 'maybe', q), then: (a, b) => Promise.resolve().then(run).then(a, b)
  };
  return q;
}
const users = {};
const createClient = () => ({from: query, auth: {getUser: async t => users[t] ? {data: {user: users[t]}} : {data: {}, error: {}}}});
const charges = {}, subs = {}; // refunds and subscriptions of the fake Stripe
const stripe = () => ({
  subscriptions: {retrieve: async id => subs[id]},
  invoices: {retrieve: async id => ({id, charge: charges[id] || null})},
  checkout: {sessions: {retrieve: async id => ({id, payment_intent: charges[id] ? {latest_charge: charges[id]} : null})}},
  paymentLinks: {retrieve: async id => ({url: id === 'plink_hk' ? 'https://buy.stripe.com/eVq14m3Eu07Mg9K2bf33W04' : 'https://buy.stripe.com/other'})},
  accounts: {retrieve: async () => ({capabilities: {transfers: 'active'}})},
  transfers: {create: async (p, o) => (transfers.push([p, o]), {id: 'tr_1'})}
});
const real = Module._load;
let mailFails = false;
Module._load = function (name, ...rest) {
  if (name === '@supabase/supabase-js') return {createClient};
  if (name === 'stripe') return stripe;
  if (/\/creation$/.test(name)) return {paid: async () => {}}; // tested in tests/companies.cjs
  if (/\/access-email$/.test(name)) return async () => { if (mailFails) throw Error('mail'); };
  return real.call(this, name, ...rest);
};
const R = require('../lib/referral.js'), pay = require('../lib/project-payment.js'), affiliateApi = require('../api/affiliate.js');
const linkPaid = require('../lib/payment-link-referral.js'), {actions} = require('../lib/admin-crm.js');

const response = () => ({code: 200, headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(n) { this.code = n; return this; }, end() { return this; }, json(v) { this.body = v; return this; }});
function track(body) {
  const src = readFileSync(resolve(__dirname, '../api/track.js'), 'utf8').replace(/^import .*$/gm, '').replace('export default async function', 'module.exports = async function');
  const context = {module: {}, process, console, createClient, ...R};
  runInNewContext(src, context);
  const res = response();
  return context.module.exports({method: 'POST', body, headers: {host: 'luminoscorp.com'}}, res).then(() => res);
}
const attach = (token, code, cookie) => { const res = response(); return affiliateApi({method: 'POST', headers: {authorization: 'Bearer ' + token, cookie}, body: {action: 'attach_referral', code}}, res).then(() => res); };
const order = (id, email, plan, more = {}, session = {}) => ({id, livemode: true, amount_total: 149000, currency: 'usd', customer_details: {email}, metadata: {plan, activity: 'x', bookkeeping: 'none', ...more}, ...session});
const refs = () => tables.referrals.map(r => [r.referred_email, r.status, r.commission, r.stripe_session_id || null]);
function reset() {
  for (const k of Object.keys(tables)) delete tables[k];
  transfers.length = 0;
  Object.assign(tables, {
    affiliates: [{id: uuid(), user_id: 'ua', referral_code: 'ANA1', joined_at: '2026-01-01', clicks: 0, commission_rate: 149, total_earned: 0, pending_payout: 0},
      {id: uuid(), user_id: 'ub', referral_code: 'TEAM.IAS0RSE', joined_at: '2026-01-01', clicks: 0, commission_rate: 149},
      {id: uuid(), user_id: 'uc', referral_code: 'OFF1', joined_at: null, clicks: 0}],
    profiles: [{id: 'ua', email: 'ana@x.io'}, {id: 'ub', email: 'team@x.io'}, {id: 'c1', email: 'client@x.io'}],
    referrals: [], project_payments: [], notifications: [], enquiries: [], payout_requests: [], payout_info: [{user_id: 'ua', stripe_account_id: 'acct_1'}]
  });
  users.t1 = {id: 'c1', email: 'client@x.io'}; users.ta = {id: 'ua', email: 'ana@x.io'};
}
(async () => {
  // Click: counted once, code kept in a cookie shared by both addresses of the site, whatever the case or the dot.
  reset();
  let res = await track({code: 'ana1'});
  assert.match(res.headers['Set-Cookie'], /^lum_ref=ANA1~\d+; .*Max-Age=2592000.*Domain=luminoscorp\.com$/);
  await track({code: 'ANA1', again: true});
  assert.equal(tables.affiliates[0].clicks, 1);
  assert.equal((await track({code: 'NOBODY'})).headers['Set-Cookie'], undefined);
  assert.equal(await R.checkoutCode('team.ias0rse'), 'TEAM.IAS0RSE');
  assert.equal(await R.checkoutCode('OFF1'), null);
  const cookie = days => ({headers: {cookie: 'a=1; lum_ref=ANA1~' + (Date.now() - days * 864e5)}});
  assert.equal(await R.checkoutCode(undefined, cookie(29)), 'ANA1');
  assert.equal(await R.checkoutCode(undefined, cookie(31)), null);

  // Account first, order later without any code: same line, right amount, one commission.
  await attach('t1', 'ANA1'); await attach('t1', 'ANA1');
  assert.deepEqual(refs(), [['client@x.io', 'registered', null, null]]);
  await Promise.all([pay(order('cs_1', 'Client@x.io', 'formation-2')), pay(order('cs_1', 'Client@x.io', 'formation-2'), {notify: false})]);
  assert.deepEqual(refs(), [['client@x.io', 'pending', 250, 'cs_1']]);
  assert.equal(tables.project_payments[0].referral_code, 'ANA1');
  // Renewal paid from the client space with another address: found from the account.
  await pay(order('cs_2', 'other@x.io', 'renewal', {user_id: 'c1'}));
  assert.deepEqual(refs()[1], ['other@x.io', 'pending', 80, 'cs_2']);

  // Second company paid from the client space, no code left in the browser.
  await pay(order('cs_7', 'client@x.io', 'formation-1', {user_id: 'c1', activity: 'Client space'}));
  assert.deepEqual(refs()[2], ['client@x.io', 'pending', 150, 'cs_7']);

  // Order first, account after: no second line.
  reset();
  await pay(order('cs_1', 'client@x.io', 'formation-1', {referral_code: 'ANA1'}));
  await attach('t1', 'ANA1');
  assert.deepEqual(refs(), [['client@x.io', 'pending', 150, 'cs_1']]);
  assert.equal(tables.referrals[0].referred_user_id, 'c1');

  // No commission: own order, unknown product, nobody behind, sign-up refused by the team.
  await pay(order('cs_3', 'ana@x.io', 'formation-1', {referral_code: 'ANA1'}));
  await attach('ta', 'ANA1');
  await R.recordPaidReferral({from: query}, order('cs_4', 'client@x.io', undefined, {kind: 'accounting', referral_code: 'ANA1'}));
  await pay(order('cs_5', 'stranger@x.io', 'formation-1'));
  tables.referrals.push({id: uuid(), affiliate_id: tables.affiliates[0].id, referred_email: 'no@x.io', status: 'rejected'});
  await pay(order('cs_6', 'no@x.io', 'formation-1'));
  assert.equal(tables.referrals.length, 2);

  // Stripe link sent on WhatsApp: found from the tagged message, the account or the link itself; other links ignored.
  reset();
  tables.enquiries.push({email: 'wa@x.io', page: '/fr · Partenaire ANA1', created_at: new Date().toISOString()},
    {email: 'old@x.io', page: '/fr · Partenaire ANA1', created_at: new Date(Date.now() - 40 * 864e5).toISOString()});
  const link = (id, email, more) => linkPaid(stripe(), order(id, email, undefined, {}, {payment_link: 'plink_hk', ...more}));
  await link('cs_1', 'wa@x.io'); await link('cs_2', 'old@x.io'); await link('cs_3', 'z@x.io', {client_reference_id: 'ANA1'});
  await link('cs_4', 'wa@x.io', {payment_link: 'plink_other'});
  assert.deepEqual(refs(), [['wa@x.io', 'pending', 150, 'cs_1'], ['z@x.io', 'pending', 150, 'cs_3']]);

  // A database failure is reported to Stripe, which sends the event again; the customer's return page still works.
  const broken = tables.affiliates; tables.affiliates = {filter() { throw Error('down'); }};
  await assert.rejects(pay(order('cs_9', 'n@x.io', 'formation-1', {referral_code: 'ANA1'})));
  await pay(order('cs_9', 'n@x.io', 'formation-1', {referral_code: 'ANA1'}), {notify: false});
  tables.affiliates = broken;
  await pay(order('cs_9', 'n@x.io', 'formation-1', {referral_code: 'ANA1'}));
  assert.equal(refs().filter(r => r[3] === 'cs_9').length, 1);

  // Approval, request and payout: clicking twice credits and pays once.
  const id = tables.referrals[0].id, twice = f => Promise.allSettled([f(), f()]);
  await twice(() => actions.referral_status({id, status: 'approved'}));
  assert.deepEqual([tables.affiliates[0].pending_payout, tables.affiliates[0].total_earned], [150, 150]);
  tables.payout_info[0].stripe_onboarded = true;
  const ask = () => { const r = response(); return affiliateApi({method: 'POST', headers: {authorization: 'Bearer ta'}, body: {action: 'request_payout'}}, r).then(() => r); };
  assert.equal((await ask()).code, 200);
  assert.equal((await ask()).code, 409);
  await twice(() => actions.pay_payout({id: tables.payout_requests[0].id}));
  assert.deepEqual([tables.affiliates[0].pending_payout, tables.affiliates[0].paid_out], [0, 150]);
  assert.ok(transfers.every(t => t[0].amount === 15000 && t[0].destination === 'acct_1' && t[1].idempotencyKey === transfers[0][1].idempotencyKey));
  // Old sign-up approved by hand (paid elsewhere): today's amount, not the old 149.
  tables.referrals.push({id: uuid(), affiliate_id: tables.affiliates[0].id, status: 'registered', commission: 149});
  await actions.referral_status({id: tables.referrals.at(-1).id, status: 'approved'});
  assert.equal(tables.affiliates[0].pending_payout, 150);

  // Monthly accounting: half of each payment, once per invoice, with a company or alone; nothing on other invoices.
  reset();
  const monthly = metadata => ({metadata, items: {data: [{quantity: 1, price: {unit_amount: 9900}}]}});
  Object.assign(subs, {s1: monthly({bookkeeping: 'monthly', formation_plan: 'formation-1', referral_code: 'ANA1'}), s2: monthly({kind: 'accounting', bookkeeping: 'monthly', user_id: 'c1'}),
    s3: monthly({bookkeeping: 'monthly', formation_plan: 'formation-1'}), other: monthly({})});
  const invoice = (id, subscription, more) => R.recordAccountingReferral(stripe(), {id, subscription, livemode: true, status: 'paid', amount_paid: 9900, billing_reason: 'subscription_cycle', customer_email: 'New@x.io', ...more}, {from: query});
  await pay(order('cs_a', 'new@x.io', 'formation-1', {referral_code: 'ANA1', bookkeeping: 'monthly'}, {subscription: 's1', amount_total: 158900}));
  await invoice('in_1', 's1', {billing_reason: 'subscription_create', amount_paid: 158900}); await invoice('in_1', 's1', {billing_reason: 'subscription_create', amount_paid: 158900});
  await invoice('in_2', 's1');
  await invoice('in_x', 'other'); await invoice('in_y', 's3', {customer_email: 'nobody@x.io'}); await invoice('in_z', 's1', {amount_paid: 0}); await invoice('in_t', 's1', {livemode: false});
  assert.deepEqual(refs(), [['new@x.io', 'pending', 150, 'cs_a'], ['new@x.io', 'pending', 49.5, 'in_1'], ['new@x.io', 'pending', 49.5, 'in_2']]);
  // Taken alone by a client who signed up through the link: found from the account.
  await attach('t1', 'ANA1'); await invoice('in_3', 's2', {customer_email: 'client@x.io', billing_reason: 'subscription_create'}); await invoice('in_4', 's2', {customer_email: 'client@x.io'});
  assert.deepEqual(refs().slice(3), [['client@x.io', 'pending', 49.5, 'in_3'], ['client@x.io', 'pending', 49.5, 'in_4']]);
  // The affiliate sees the service, the amount and the commission of each line, and only their own clients.
  tables.referrals.push({id: uuid(), affiliate_id: tables.affiliates[1].id, referred_email: 'secret@x.io', status: 'pending', commission: 150, created_at: '2026-01-01'},
    {id: uuid(), affiliate_id: tables.affiliates[0].id, referred_email: 'later@x.io', status: 'registered', commission: null, created_at: '2026-01-01'});
  const mine = response();
  await affiliateApi({method: 'GET', headers: {authorization: 'Bearer ta'}}, mine);
  const seen = Object.fromEntries(mine.body.referrals.map(r => [tables.referrals.find(x => x.id === r.id).stripe_session_id || r.email, [r.services.join('+'), r.amount, r.commission]]));
  assert.deepEqual(seen, {cs_a: ['formation-1', 149000, 150], in_1: ['accounting', 9900, 49.5], in_2: ['accounting', 9900, 49.5], in_3: ['accounting', 9900, 49.5], in_4: ['accounting', 9900, 49.5], 'later@x.io': ['', null, null]});
  // Money given back before the approval: nothing on a full refund, half of what is left on a partial one.
  const line = key => tables.referrals.find(r => r.stripe_session_id === key), approve = key => actions.referral_status({id: line(key).id, status: 'approved'});
  charges.in_1 = {amount: 158900, amount_refunded: 158900}; charges.in_2 = {amount: 9900, amount_refunded: 4900}; charges.cs_a = {amount: 158900, amount_refunded: 158900};
  await assert.rejects(approve('in_1'), /rembours/); await assert.rejects(approve('cs_a'), /rembours/);
  await approve('in_2'); await approve('in_3');
  assert.deepEqual([line('in_1').status, line('in_2').commission, tables.affiliates[0].pending_payout], ['pending', 25, 74.5]);

  // Amounts changed in /admin: for everybody, for one affiliate, for one line. Only what is paid afterwards changes.
  reset();
  const [ana] = tables.affiliates, std = {'formation-1': 120, 'formation-complete': 300, 'formation-growth': 500, renewal: 60, 'formation-2': 250, accounting: 40};
  const buy = (key, code, plan = 'formation-1') => pay(order(key, key + '@x.io', plan, {referral_code: code}));
  const paidTo = key => tables.referrals.find(r => r.stripe_session_id === key)?.commission;
  const publicRates = async () => { const r = response(); await affiliateApi({method: 'GET', headers: {}, query: {rates: '1'}}, r); return r.body; };
  assert.deepEqual(await publicRates(), {'formation-1': 150, 'formation-complete': 250, 'formation-growth': 250, renewal: 80});
  await buy('cs_old', 'ANA1');
  await actions.affiliate_rates({rates: std});
  await actions.affiliate_rates({affiliate_id: ana.id, rates: {'formation-1': '200.5', renewal: 0, accounting: ''}});
  for (const [key, code, plan] of [['cs_n1', 'ANA1'], ['cs_n2', 'TEAM.IAS0RSE'], ['cs_n3', 'ANA1', 'formation-growth'], ['cs_n4', 'ANA1', 'renewal']]) await buy(key, code, plan);
  await invoice('in_n', 's1');
  assert.deepEqual(['cs_old', 'cs_n1', 'cs_n2', 'cs_n3', 'cs_n4', 'in_n'].map(paidTo), [150, 200.5, 120, 500, undefined, 39.6]);
  assert.deepEqual(await publicRates(), {'formation-1': 120, 'formation-complete': 300, 'formation-growth': 500, renewal: 60});
  const space = response(); await affiliateApi({method: 'GET', headers: {authorization: 'Bearer ta'}}, space);
  assert.deepEqual([space.body.rates['formation-1'], space.body.rates['formation-complete'], space.body.rates.renewal], [200.5, 300, 0]);
  // Refused: a missing amount for everybody, a negative one, more than the price of the offer, an unknown affiliate. Nothing is saved.
  for (const body of [{rates: {...std, renewal: ''}}, {rates: {...std, renewal: -1}}, {rates: {...std, 'formation-1': 1500}}, {rates: {...std, renewal: 'x'}}, {affiliate_id: uuid(), rates: {}}]) await assert.rejects(actions.affiliate_rates(body));
  assert.equal((await publicRates())['formation-1'], 120);
  // One line, before its approval only.
  const one = tables.referrals.find(r => r.stripe_session_id === 'cs_n1'), change = amount => actions.referral_amount({id: one.id, amount});
  await change('175'); await assert.rejects(change(0)); await assert.rejects(change(1490.5));
  await actions.referral_status({id: one.id, status: 'approved'});
  assert.deepEqual([one.commission, ana.pending_payout], [175, 175]);
  await assert.rejects(change(300), /déjà traitée/);
  // All boxes emptied: back to the standard amounts. A broken read is reported, never replaced by a guess.
  await actions.affiliate_rates({affiliate_id: ana.id, rates: {}});
  await buy('cs_n5', 'ANA1'); assert.equal(paidTo('cs_n5'), 120);
  tables.admin_settings[0].value = '{broken'; await assert.rejects(buy('cs_n6', 'ANA1')); assert.equal(paidTo('cs_n6'), undefined);
  tables.admin_settings.length = 0;
  // An employee cannot change them.
  const ctx = {module: {}, console, process: {env: {SUPABASE_SERVICE_ROLE_KEY: 'x'}}, require: p => /session/.test(p) ? {session: async () => ({role: 'staff'})} : {actions}};
  runInNewContext(readFileSync(resolve(__dirname, '../api/admin.js'), 'utf8'), ctx);
  for (const action of ['affiliate_rates', 'referral_amount']) { const r = response(); await ctx.module.exports({method: 'POST', headers: {'content-type': 'application/json'}, body: {action}}, r); assert.equal(r.code, 403); }

  // The Affiliate tab creates the link once, even from two tabs, and never changes an existing code.
  const open = t => { const r = response(); return affiliateApi({method: 'POST', headers: {authorization: 'Bearer ' + t}, body: {action: 'join'}}, r).then(() => r); };
  const both = await Promise.all([open('t1'), open('t1')]);
  assert.deepEqual(both.map(r => r.code), [200, 200]);
  assert.equal(both[0].body.affiliate.referral_code, both[1].body.affiliate.referral_code);
  assert.equal(tables.affiliates.filter(a => a.user_id === 'c1').length, 1);
  assert.equal((await open('ta')).body.affiliate.referral_code, 'ANA1');
  users.tc = {id: 'uc', email: 'c@x.io'}; // an old account whose code was never used
  assert.equal((await open('tc')).body.affiliate.referral_code, 'OFF1');
  assert.ok(!tables.notifications.some(n => n.type === 'new_affiliate'));

  // Every public page keeps the code.
  const {execSync} = require('node:child_process');
  const missing = execSync("git ls-files '*.html'", {cwd: resolve(__dirname, '..')}).toString().trim().split('\n')
    .filter(f => !/^(luminous\/|admin|dashboard)/.test(f) && !readFileSync(resolve(__dirname, '..', f), 'utf8').includes('/google-ads.js'));
  assert.deepEqual(missing, []);
  console.log('PASS: affiliate links (click, account, order, Stripe link, renewal, commission, payout, every page)');
})().catch(e => { console.error(e); process.exit(1); });
