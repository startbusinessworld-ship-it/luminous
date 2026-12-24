// Every Luminos payment: the ones recorded by the site plus older Stripe orders. Used by /admin, the client's
// companies and the renewal reminders, so they all count the same orders.
const history = require('./admin-stripe-history');

// Older payment links carry no plan: tell HK renewals (990 USD until December 2026) and 2-year formations apart by amount.
// A renewal at today's 1,490 USD costs the same as a formation: it is known by the plan its checkout carries (lib/companies.js).
const BY_AMOUNT = {99000: 'renewal', 149000: 'formation-1', 249000: 'formation-2'};
const like = value => value.replace(/[\\%_]/g, c => '\\' + c);

// `client` = {id, email}: only this client's payments.
module.exports = async function sitePayments(db, client) {
  const payments = [], seen = new Set();
  const read = async filter => {
    for (let offset = 0; ; offset += 500) {
      const page = await filter(db.from('project_payments').select('*').eq('live_mode', true))
        .order('recorded_at', {ascending: false}).order('stripe_session_id').range(offset, offset + 499);
      if (page.error) throw page.error;
      for (const p of page.data) if (!seen.has(p.stripe_session_id)) { seen.add(p.stripe_session_id); payments.push(p); }
      if (page.data.length < 500) return;
    }
  };
  if (client) { await read(q => q.eq('claimed_by', client.id)); await read(q => q.ilike('email', like(client.email))); }
  else await read(q => q);
  let past = await history(client?.email);
  // Stripe's search may miss an address typed with capitals: look in the full list (kept five minutes).
  if (client && !payments.length && !past.payments.length) {
    const every = await history();
    past = {...every, payments: every.payments.filter(order => order.email === client.email.trim().toLowerCase())};
  }
  const countries = new Map(past.payments.map(order => [order.stripe_session_id, order.country]));
  for (const p of payments) if (!p.country && countries.get(p.stripe_session_id)) p.country = countries.get(p.stripe_session_id);
  for (const order of past.payments) if (!seen.has(order.stripe_session_id)) payments.push(order);
  const orders = new Map(past.payments.map(order => [order.stripe_session_id, order]));
  for (const p of payments) if (orders.get(p.stripe_session_id)?.refunded) p.refunded = true;
  for (const p of payments) if (!p.plan && String(p.currency || 'usd').toLowerCase() === 'usd' && BY_AMOUNT[p.amount_paid]) p.plan = BY_AMOUNT[p.amount_paid];
  // Other prices (euros, discounts): what the Stripe order says it was for.
  for (const p of payments) if (!p.plan && orders.get(p.stripe_session_id)?.kind) p.plan = orders.get(p.stripe_session_id).kind;
  const mine = client ? payments.filter(p => !p.claimed_by || p.claimed_by === client.id) : payments;
  return {payments: mine, past};
};
