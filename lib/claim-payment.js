// Ties a paid Stripe order to the signed-in client, whatever address was typed at checkout. The session id is only
// known by the browser that paid (Stripe's return page). It is checked with Stripe and works for one account only.
const recordPayment = require('./project-payment');
const PLANS = require('./plans').ORDERS;
const fail = (status, message) => Object.assign(new Error(message), {status});

// true: paid and theirs. false: Stripe has not confirmed yet. Errors: 400/404 `session` (nothing to wait for), 409 `claimed`.
module.exports = async function claimPayment(db, user, id) {
  if (typeof id !== 'string' || !/^cs_(test|live)_[a-zA-Z0-9]+$/.test(id)) throw fail(400, 'session');
  let session;
  try { session = await require('stripe')(process.env.STRIPE_SECRET_KEY).checkout.sessions.retrieve(id, {expand: ['payment_intent.latest_charge', 'invoice.charge']}); }
  catch (e) { throw e.code === 'resource_missing' ? fail(404, 'session') : e; }
  const meta = session.metadata || {}, intent = session.payment_intent;
  if (meta.user_id && meta.user_id !== user.id) throw fail(404, 'session');
  if (meta.plan && !PLANS.includes(meta.plan)) throw fail(404, 'session');
  if (session.payment_status !== 'paid') {
    if (session.status !== 'complete' || ['requires_payment_method', 'canceled'].includes(intent?.status)) throw fail(404, 'session');
    return false;
  }
  if (intent?.latest_charge?.refunded || session.invoice?.charge?.refunded) throw fail(404, 'session');
  if (meta.plan) await recordPayment({...session, invoice: session.invoice?.id || session.invoice}, {notify: false});
  else {
    // Paid by a Stripe link: the same rules as everywhere say if this order is a company, and which one.
    const email = session.customer_details?.email || session.customer_email || '';
    const order = email && (await require('./site-payments')(db, {id: user.id, email})).payments.find(p => p.stripe_session_id === id && PLANS.includes(p.plan) && !p.refunded);
    if (!order) throw fail(404, 'session');
    const {error} = await db.from('project_payments').upsert({stripe_session_id: id, email: order.email, plan: order.plan, activity: 'Payment link', accounting: 'none', company_name: order.company_name,
      amount_paid: order.amount_paid, currency: order.currency, live_mode: session.livemode, recorded_at: order.recorded_at}, {onConflict: 'stripe_session_id', ignoreDuplicates: true});
    if (error) throw error;
  }
  if (meta.user_id) return true; // paid from the client space: recorded with its owner
  const row = await db.from('project_payments').update({claimed_by: user.id}).eq('stripe_session_id', id).is('claimed_by', null).select('stripe_session_id');
  if (row.error) throw row.error;
  if (row.data.length) return true;
  const owner = await db.from('project_payments').select('claimed_by').eq('stripe_session_id', id).maybeSingle();
  if (owner.error) throw owner.error;
  if (owner.data?.claimed_by !== user.id) throw fail(409, 'claimed');
  return true;
};
