// Which Stripe orders count as a Hong Kong company, with what plan, and which were refunded.
const assert = require('node:assert/strict');
const Module = require('node:module');
// Like Stripe's: can be looped over, but awaiting it gives a plain first page.
const list = rows => Object.assign(Promise.resolve({object: 'list', data: rows}), {async *[Symbol.asyncIterator]() { yield* rows; }});
const link = {url: 'https://buy.stripe.com/eVq14m3Eu07Mg9K2bf33W04'};
const session = (id, amount_total, title, more) => ({id, amount_total, title, livemode: true, payment_status: 'paid', created: 1770000000, currency: 'usd', payment_intent: 'pi_' + id, metadata: {}, customer_details: {email: id + '@X.io'}, ...more});
const sessions = [session('euro', 120000, 'Création Société Hong Kong 🇭🇰', {currency: 'eur'}), session('talk', 15000, 'Session business privée', {currency: 'eur'}),
  session('update', 560000, 'Update Company Hong Kong 🇭🇰'), session('promo', 126650, '', {payment_link: link}), session('old', 99000, '', {payment_link: link}),
  session('back', 149000, '', {payment_link: link}), session('part', 149000, '', {payment_link: link})];
let refunds = [{payment_intent: 'pi_back', amount: 149000, status: 'succeeded'}, {payment_intent: 'pi_part', amount: 1000, status: 'succeeded'}], asked = [];
class Stripe {
  constructor() {
    this.paymentLinks = {list: () => list([]), listLineItems: () => list([])};
    this.refunds = {list: () => { if (!refunds) throw Error('permission'); return list(refunds); }};
    this.checkout = {sessions: {list: q => (asked.push(q), list(sessions.filter(s => !q.customer_details || s.customer_details.email === q.customer_details.email))),
      listLineItems: id => list([{description: sessions.find(s => s.id === id).title, price: {product: 'p_' + id}}])}};
  }
}
const real = Module._load;
Module._load = function (name, ...rest) { return name === 'stripe' ? Stripe : real.call(this, name, ...rest); };
process.env.STRIPE_SECRET_KEY = 'sk_live_x';
const q = {select: () => q, eq: () => q, ilike: () => q, order: () => q, range: async () => ({data: []})}, db = {from: () => q};
(async () => {
  const sitePayments = require('../lib/site-payments.js');
  const {payments} = await sitePayments(db);
  assert.deepEqual(payments.map(p => [p.stripe_session_id, p.plan, !!p.refunded]), [['euro', 'formation-1', false], ['update', 'renewal', false], ['promo', 'formation-1', false], ['old', 'renewal', false], ['back', 'formation-1', true], ['part', 'formation-1', false]]);
  // An address typed with capitals in Stripe is still found, and only that client's orders come back.
  assert.deepEqual((await sitePayments(db, {id: 'u', email: 'euro@x.io'})).payments.map(p => p.stripe_session_id), ['euro']);
  assert.deepEqual((await sitePayments(db, {id: 'u', email: 'nobody@x.io'})).payments, []);
  // Refunds unreadable: said so, the payments still load.
  refunds = null; console.error = () => {};
  assert.equal((await sitePayments(db, {id: 'u', email: 'euro@X.io'})).past.audit.refundsRead, false);
  console.log('PASS: site payments (plans, other services ignored, refunds, addresses with capitals)');
})().catch(e => { console.error(e); process.exit(1); });
