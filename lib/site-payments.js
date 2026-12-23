// Every Luminos payment: the ones recorded by the site plus older Stripe orders. Used by /admin, the client's
// companies and the renewal reminders, so they all count the same orders.
const history = require('./admin-stripe-history');

// Older payment links carry no plan: tell HK renewals (990 USD) and 2-year formations apart by amount.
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
  const past = await history(client?.email);
  const countries = new Map(past.payments.map(order => [order.stripe_session_id, order.country]));
  for (const p of payments) if (!p.country && countries.get(p.stripe_session_id)) p.country = countries.get(p.stripe_session_id);
  for (const order of past.payments) if (!seen.has(order.stripe_session_id)) payments.push(order);
  for (const p of payments) if (!p.plan && String(p.currency || 'usd').toLowerCase() === 'usd' && BY_AMOUNT[p.amount_paid]) p.plan = BY_AMOUNT[p.amount_paid];
  const mine = client ? payments.filter(p => !p.claimed_by || p.claimed_by === client.id) : payments;
  return {payments: mine, past};
};
