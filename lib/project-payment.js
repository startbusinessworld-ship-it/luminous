const { createClient } = require('@supabase/supabase-js');

const sendAccessEmail = require('./access-email');

module.exports = async function recordPayment(session, {notify = true} = {}) {
  const meta = session.metadata;
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  const {data: added, error} = await db.from('project_payments').upsert({
    stripe_session_id: session.id,
    stripe_subscription_id: session.subscription || null,
    email: session.customer_details?.email || session.customer_email,
    plan: meta.plan,
    activity: meta.activity,
    registered_office: meta.registered_office || null,
    company_name: session.custom_fields?.find(field => field.key === 'company_name')?.text?.value || meta.company_name || null,
    accounting: meta.bookkeeping,
    amount_paid: session.amount_total,
    currency: session.currency,
    live_mode: session.livemode,
    // Renewal paid from the client space: we already know who pays and for which company.
    ...(meta.user_id ? {claimed_by: meta.user_id} : {}),
    ...(meta.dossier_id ? {dossier_id: meta.dossier_id} : {})
  }, {onConflict: 'stripe_session_id', ignoreDuplicates: true}).select('email');
  if (error) throw error;
  // The webhook and the browser return both come here: only the first one tells the team what to do.
  if (added?.length && meta.renewal_due && session.livemode) {
    const task = await db.from('crm_tasks').insert({email: added[0].email.toLowerCase(), due_date: meta.renewal_due, created_by: 'Site',
      title: 'Renouvellement payé : faire le dépôt' + (meta.company_name ? ' de ' + meta.company_name : '')});
    if (task.error) console.error('Renewal task not created', session.id, task.error.message);
  }
  if (added?.length && session.livemode) await require('./team-alerts').alert('Paiement reçu : ' + (meta.plan === 'renewal' ? 'renouvellement' : 'création de société'),
    [(session.amount_total / 100).toLocaleString('fr-FR') + ' ' + String(session.currency || 'usd').toUpperCase() + ' · ' + added[0].email, meta.company_name || ''], added[0].email, 'pay-' + session.id);
  // A company paid from the client space opens its file right away. If this fails, the payment alone still opens it.
  if (added?.length && meta.user_id && /^formation-/.test(meta.plan) && session.livemode) {
    try { await require('./creation').paid(db, session); }
    catch (openError) { console.error('Company not opened', session.id, openError?.message); }
  }
  // Always looked up: the affiliate can also be found from the client's account, without a code in the order.
  let missed;
  try { await require('./referral').recordPaidReferral(db, session); }
  catch (referralError) { missed = referralError; console.error('Referral not recorded', session.id, referralError?.message); }
  if (notify) {
    await sendAccessEmail(db, session);
    if (missed) throw missed; // Stripe sends the event again, so the commission is not lost
  }
  else {
    try { await sendAccessEmail(db, session); }
    catch { /* Stripe webhook retries delivery independently of the customer return. */ }
  }
};
