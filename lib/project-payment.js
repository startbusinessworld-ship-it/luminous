const { createClient } = require('@supabase/supabase-js');

const sendAccessEmail = require('./access-email');

module.exports = async function recordPayment(session, {notify = true} = {}) {
  const meta = session.metadata;
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  const {error} = await db.from('project_payments').upsert({
    stripe_session_id: session.id,
    stripe_subscription_id: session.subscription || null,
    email: session.customer_details?.email || session.customer_email,
    plan: meta.plan,
    activity: meta.activity,
    registered_office: meta.registered_office || null,
    company_name: session.custom_fields?.find(field => field.key === 'company_name')?.text?.value || null,
    accounting: meta.bookkeeping,
    amount_paid: session.amount_total,
    currency: session.currency,
    live_mode: session.livemode
  }, {onConflict: 'stripe_session_id', ignoreDuplicates: true});
  if (error) throw error;
  if (meta.referral_code) {
    try { await require('./referral').recordPaidReferral(db, session); }
    catch (referralError) { console.error('Referral not recorded', session.id, referralError?.message); }
  }
  if (notify) await sendAccessEmail(db, session);
  else {
    try { await sendAccessEmail(db, session); }
    catch { /* Stripe webhook retries delivery independently of the customer return. */ }
  }
};
