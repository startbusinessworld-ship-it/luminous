// Affiliate referrals carried through checkout (?ref=CODE on the site → Stripe metadata → commission to validate in /admin).
const {createClient} = require('@supabase/supabase-js');
const db = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
  {auth: {persistSession: false, autoRefreshToken: false}});

// Returns the code only if it belongs to an active affiliate; never blocks the checkout.
async function checkoutCode(value) {
  const code = typeof value === 'string' ? value.trim().toUpperCase() : '';
  if (!/^[A-Z0-9]{2,40}$/.test(code)) return null;
  try {
    const {data} = await db().from('affiliates').select('*').eq('referral_code', code).maybeSingle();
    return data && (!('joined_at' in data) || data.joined_at) ? code : null;
  } catch { return null; }
}

// Commission per paid order (user decision, Dec 2026): HK company 1 year $150, 2 years $250, renewal $80
// (rounded from 149/249 at the user's request, Dec 21 2026).
const COMMISSION = {'formation-1': 150, 'formation-2': 250, renewal: 80};
const commissionFor = plan => COMMISSION[plan] ?? 150;

// Called once a checkout is paid: creates a "pending" commission for the admin to approve.
async function recordPaidReferral(sb, session) {
  const code = session.metadata?.referral_code;
  const {data: aff} = await sb.from('affiliates').select('id,user_id').eq('referral_code', code).maybeSingle();
  if (!aff) return;
  const email = (session.customer_details?.email || session.customer_email || '').toLowerCase();
  const {data: owner} = await sb.from('profiles').select('email').eq('id', aff.user_id).maybeSingle();
  if (owner?.email && owner.email.toLowerCase() === email) return; // no commission on your own order
  await sb.from('project_payments').update({referral_code: code}).eq('stripe_session_id', session.id);
  const {error} = await sb.from('referrals').upsert({
    affiliate_id: aff.id, referred_email: email, status: 'pending', commission: commissionFor(session.metadata?.plan),
    stripe_session_id: session.id, amount_paid: session.amount_total
  }, {onConflict: 'stripe_session_id', ignoreDuplicates: true});
  if (error) throw error;
  await sb.from('notifications').insert({type: 'new_referral', user_id: aff.user_id, title: 'New referred order',
    message: email + ' paid an order with referral code ' + code + '. Commission to approve.', read: false});
}

module.exports = {checkoutCode, recordPaidReferral, commissionFor};
