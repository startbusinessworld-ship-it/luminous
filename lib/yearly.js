// The yearly payment of a Hong Kong offer (lib/plans.js): a Stripe subscription that renews by itself at the same price.
const {PLANS} = require('./plans');
const stripe = () => require('stripe')(process.env.STRIPE_SECRET_KEY);
const live = new Map(); // subscription → {state, at}, running ones only
const isoDay = seconds => new Date(seconds * 1000).toISOString().slice(0, 10);

// {ok, ends, next, url}: running or not, the day it stops if the client ended it, the next charge, and Stripe's page to pay a refused one.
async function state(id, fresh) {
  const known = live.get(id);
  if (!fresh && known && Date.now() - known.at < 10 * 60e3) return known.state;
  try {
    const s = await stripe().subscriptions.retrieve(id, {expand: ['latest_invoice']}), ok = ['active', 'trialing', 'past_due'].includes(s.status), due = s.latest_invoice;
    const value = {id, ok, ends: ok && (s.cancel_at || s.cancel_at_period_end) ? isoDay(s.cancel_at || s.current_period_end) : null, next: ok && s.current_period_end ? isoDay(s.current_period_end) : null,
      url: s.status === 'past_due' && due?.status === 'open' && due.hosted_invoice_url || null};
    if (ok) live.set(id, {state: value, at: Date.now()}); else live.delete(id);
    return value;
  } catch (e) {
    if (e.statusCode === 404) return {id, ok: false, ends: null, next: null, url: null};
    return known?.state || {id, ok: true, ends: null, next: null, url: null}; // Stripe unavailable: do not lock a client out, nor ask them to pay
  }
}

// Stops the automatic renewal at the end of the year already paid, or takes it up again.
async function renew(id, on) {
  if (!id || !(await state(id, true)).ok) throw Object.assign(new Error('subscription'), {status: 409});
  await stripe().subscriptions.update(id, {cancel_at_period_end: !on});
}

// Called for each paid Stripe invoice. A new year becomes a renewal of the same company, once, with its team task, its emails and the
// commission of the affiliate. The first year is recorded from its checkout.
async function recordRenewal(client, invoice) {
  if (!invoice.livemode || invoice.status !== 'paid' || !(invoice.amount_paid > 0) || invoice.billing_reason !== 'subscription_cycle') return;
  const id = invoice.subscription || invoice.parent?.subscription_details?.subscription;
  if (!id) return;
  const {metadata: meta = {}} = await client.subscriptions.retrieve(id);
  if (meta.kind !== 'yearly' || !Object.hasOwn(PLANS, meta.plan)) return;
  const db = require('@supabase/supabase-js').createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {auth: {persistSession: false, autoRefreshToken: false}});
  const {data, error} = await db.from('project_payments').select('email,claimed_by,dossier_id,company_name,referral_code').eq('stripe_subscription_id', id).order('recorded_at').limit(1);
  if (error) throw error;
  const first = data[0] || {};
  let company = first.company_name;
  if (first.dossier_id) {
    const file = await db.from('dossiers').select('company_name').eq('id', first.dossier_id).maybeSingle();
    if (file.error) throw file.error;
    company = file.data?.company_name || company;
  }
  const add = (key, value) => value ? {[key]: value} : {};
  await require('./project-payment')({
    id: invoice.id, mode: 'subscription', subscription: id, invoice: invoice.id, livemode: true, amount_total: invoice.amount_paid, currency: invoice.currency,
    customer_email: first.email || invoice.customer_email,
    metadata: {product_type: 'renewal', plan: 'renewal', activity: 'Annual renewal', bookkeeping: meta.bookkeeping, renewal_due: isoDay(invoice.created),
      ...add('user_id', first.claimed_by), ...add('dossier_id', first.dossier_id), ...add('company_name', company), ...add('referral_code', meta.referral_code || first.referral_code)}
  });
}

module.exports = {state, renew, recordRenewal};
