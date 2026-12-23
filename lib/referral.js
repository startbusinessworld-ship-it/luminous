// Affiliate referrals: ?ref=CODE on the site → kept 30 days in the browser → Stripe metadata → commission to validate in /admin.
const {createClient} = require('@supabase/supabase-js');
const db = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
  {auth: {persistSession: false, autoRefreshToken: false}});

const DAYS = 30, COOKIE = 'lum_ref';
// The first codes contain a dot or a dash (TEAM.IAS0RSE).
const clean = value => {
  const code = typeof value === 'string' ? value.trim().toUpperCase() : '';
  return /^[A-Z0-9][A-Z0-9._-]{1,39}$/.test(code) ? code : null;
};
const isActive = a => !!a && (!('joined_at' in a) || !!a.joined_at);
const like = value => value.replace(/[\\%_]/g, c => '\\' + c);

async function activeAffiliate(sb, value) {
  const code = clean(value);
  if (!code) return null;
  const {data, error} = await sb.from('affiliates').select('*').eq('referral_code', code).maybeSingle();
  if (error) throw error;
  return isActive(data) ? data : null;
}

// Cookie set by /api/track: it covers luminoscorp.com and www.luminoscorp.com, and Safari keeps it the full
// 30 days (it deletes what a script stored after 7 days). Value: CODE~time of the click.
function refCookie(code, host) {
  const domain = /(^|\.)luminoscorp\.com$/.test(String(host || '').split(':')[0]) ? '; Domain=luminoscorp.com' : '';
  return `${COOKIE}=${code}~${Date.now()}; Path=/; Max-Age=${DAYS * 86400}; SameSite=Lax; Secure${domain}`;
}
function cookieCode(req) {
  const found = String(req?.headers?.cookie || '').match(/(?:^|;\s*)lum_ref=([^;~]+)~(\d+)/);
  return found && Date.now() - Number(found[2]) < DAYS * 864e5 ? clean(found[1]) : null;
}

// Returns the code only if it belongs to an active affiliate; never blocks the checkout.
async function checkoutCode(value, req) {
  const code = clean(value) || cookieCode(req);
  if (!code) return null;
  try { return (await activeAffiliate(db(), code))?.referral_code || null; } catch { return null; }
}

// Commission per paid order (user decision, Dec 2026): HK company 1 year $150, 2 years $250, renewal $80
// (rounded from 149/249 at the user's request, Dec 21 2026). Any other plan, such as accounting alone, earns nothing.
const COMMISSION = {'formation-1': 150, 'formation-2': 250, renewal: 80};
const commissionFor = plan => COMMISSION[plan] ?? null;

// Who brought this client: the code of the order, else the account created through a partner link,
// else a WhatsApp message sent from the site in the last 30 days with a partner tag.
async function affiliateOf(sb, session, email) {
  const direct = await activeAffiliate(sb, session.metadata?.referral_code || session.client_reference_id);
  if (direct) return direct;
  const rows = [];
  const read = async query => {
    const {data, error} = await query.order('created_at', {ascending: false}).limit(5);
    if (error) throw error;
    rows.push(...data);
  };
  if (session.metadata?.user_id) await read(sb.from('referrals').select('affiliate_id').neq('status', 'rejected').eq('referred_user_id', session.metadata.user_id));
  if (!rows.length && email) await read(sb.from('referrals').select('affiliate_id').neq('status', 'rejected').ilike('referred_email', like(email)));
  for (const row of rows) {
    const {data, error} = await sb.from('affiliates').select('*').eq('id', row.affiliate_id).maybeSingle();
    if (error) throw error;
    if (isActive(data)) return data;
  }
  if (!email) return null;
  const {data, error} = await sb.from('enquiries').select('page').eq('email', email).like('page', '%Partenaire %')
    .gte('created_at', new Date(Date.now() - DAYS * 864e5).toISOString()).order('created_at', {ascending: false}).limit(1);
  if (error) throw error;
  return activeAffiliate(sb, data[0]?.page.split('Partenaire ')[1]);
}

// Called once a checkout is paid: creates a "pending" commission for the admin to approve. Safe to call several times.
async function recordPaidReferral(sb, session, plan = session.metadata?.plan) {
  const commission = commissionFor(plan);
  if (!commission) return;
  const email = (session.customer_details?.email || session.customer_email || '').trim().toLowerCase();
  const aff = await affiliateOf(sb, session, email);
  if (!aff) return;
  const {data: owner, error: ownerError} = await sb.from('profiles').select('email').eq('id', aff.user_id).maybeSingle();
  if (ownerError) throw ownerError;
  if (session.metadata?.user_id === aff.user_id || (owner?.email && owner.email.toLowerCase() === email)) return; // no commission on your own order
  const traced = await sb.from('project_payments').update({referral_code: aff.referral_code}).eq('stripe_session_id', session.id);
  if (traced.error) throw traced.error;

  const {data: known, error: knownError} = await sb.from('referrals').select('id').eq('stripe_session_id', session.id).maybeSingle();
  if (knownError) throw knownError;
  if (known) return;
  const paid = {status: 'pending', commission, stripe_session_id: session.id, amount_paid: session.amount_total};
  // The client already appears as "registered": the same line becomes the order, so it is never paid twice.
  const {data: signups, error: signupError} = await sb.from('referrals').select('id').eq('affiliate_id', aff.id).ilike('referred_email', like(email))
    .eq('status', 'registered').is('stripe_session_id', null).limit(1);
  if (signupError) throw signupError;
  let saved = signups.length ? await sb.from('referrals').update(paid).eq('id', signups[0].id).eq('status', 'registered').select('id') : {data: []};
  if (saved.error && saved.error.code !== '23505') throw saved.error;
  if (!saved.error && !saved.data.length) {
    saved = await sb.from('referrals').upsert({affiliate_id: aff.id, referred_email: email, ...paid}, {onConflict: 'stripe_session_id', ignoreDuplicates: true}).select('id');
    if (saved.error) throw saved.error;
  }
  if (!saved.data?.length) return; // the webhook and the browser return came at the same time
  await sb.from('notifications').insert({type: 'new_referral', user_id: aff.user_id, title: 'New referred order',
    message: email + ' paid an order with referral code ' + aff.referral_code + '. Commission to approve.', read: false});
}

module.exports = {checkoutCode, recordPaidReferral, commissionFor, activeAffiliate, refCookie, cookieCode};
