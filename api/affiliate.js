// Affiliate programme API for signed-in clients (Authorization: Bearer <Supabase access token>).
// GET  → the user's affiliate status, Stripe connection and payout requests
// GET ?rates=1 → the amounts shown on the public partner pages (no sign-in)
// POST {action:'join'}               → first time the Affiliate tab is opened: creates the referral link, always the same one after
// POST {action:'connect'}            → Stripe Connect onboarding link
// POST {action:'stripe_refresh'}     → re-check the Stripe account after onboarding
// POST {action:'request_payout'}     → ask Luminos to pay the approved balance
// POST {action:'attach_referral', code} → after sign-up, credit the affiliate who referred this account
const {createClient} = require('@supabase/supabase-js');

const rates = require('../lib/affiliate-rates');

const fail = (status, message) => Object.assign(new Error(message), {status});
const db = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
  {auth: {persistSession: false, autoRefreshToken: false}});

function newCode(name) {
  const base = String(name || '').normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 8) || 'LUMINOS';
  return base + require('node:crypto').randomBytes(3).toString('hex').toUpperCase().slice(0, 4);
}

async function state(sb, user) {
  const [aff, info] = await Promise.all([
    sb.from('affiliates').select('*').eq('user_id', user.id).maybeSingle(),
    sb.from('payout_info').select('stripe_account_id,stripe_onboarded').eq('user_id', user.id).maybeSingle()
  ]);
  if (aff.error) throw aff.error;
  const affiliate = aff.data && (!('joined_at' in aff.data) || aff.data.joined_at) ? aff.data : null;
  const requests = affiliate ? (await sb.from('payout_requests').select('id,amount,status,created_at,processed_at').eq('user_id', user.id).order('created_at', {ascending: false})).data || [] : [];
  const {referralList} = require('../lib/referral');
  const referrals = affiliate ? await referralList(sb, affiliate.id) : [];
  return {affiliate, rates: affiliate && rates.ratesOf(await rates.read(sb), affiliate.id), referrals, stripe: {connected: !!info.data?.stripe_account_id, onboarded: !!info.data?.stripe_onboarded}, requests};
}

const actions = {
  async join(sb, user) {
    const {data: existing} = await sb.from('affiliates').select('id,joined_at').eq('user_id', user.id).maybeSingle();
    if (existing) {
      if ('joined_at' in existing && !existing.joined_at) {
        const r = await sb.from('affiliates').update({joined_at: new Date().toISOString()}).eq('id', existing.id);
        if (r.error) throw r.error;
      }
    } else {
      const {data: profile} = await sb.from('profiles').select('full_name').eq('id', user.id).maybeSingle();
      for (let attempt = 0; attempt < 3; attempt++) {
        const row = {user_id: user.id, referral_code: newCode(profile?.full_name || user.email.split('@')[0]), total_earned: 0, pending_payout: 0, joined_at: new Date().toISOString()};
        let r = await sb.from('affiliates').insert(row);
        if (r.error?.code === '42703') { delete row.joined_at; r = await sb.from('affiliates').insert(row); }
        if (!r.error) break;
        // Two tabs opened together: the other one has just created the link.
        if (r.error.code === '23505' && (await sb.from('affiliates').select('id').eq('user_id', user.id).maybeSingle()).data) break;
        if (r.error.code !== '23505' || attempt === 2) throw r.error;
      }
    }
  },

  async connect(sb, user, req) {
    const {affiliate} = await state(sb, user);
    if (!affiliate) throw fail(403, 'Join the affiliate programme first');
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    const {data: info} = await sb.from('payout_info').select('stripe_account_id').eq('user_id', user.id).maybeSingle();
    let accountId = info?.stripe_account_id;
    if (!accountId) {
      const account = await stripe.accounts.create({
        type: 'express', email: user.email, capabilities: {transfers: {requested: true}},
        settings: {payouts: {schedule: {interval: 'manual'}}}, metadata: {luminos_user_id: user.id}
      }, {idempotencyKey: 'luminos-connect-' + user.id});
      accountId = account.id;
      const saved = await sb.from('payout_info').upsert({user_id: user.id, stripe_account_id: accountId, stripe_onboarded: false, updated_at: new Date().toISOString()}, {onConflict: 'user_id'});
      if (saved.error) throw saved.error;
    }
    const origin = /^https:\/\/([a-z0-9-]+\.)*(luminoscorp\.com|vercel\.app)$/.test(req.headers.origin || '') ? req.headers.origin : 'https://www.luminoscorp.com';
    const link = await stripe.accountLinks.create({
      account: accountId, type: 'account_onboarding',
      refresh_url: origin + '/dashboard?stripe=refresh', return_url: origin + '/dashboard?stripe=success'
    });
    return {url: link.url};
  },

  async stripe_refresh(sb, user) {
    const {data: info} = await sb.from('payout_info').select('stripe_account_id').eq('user_id', user.id).maybeSingle();
    if (!info?.stripe_account_id) return {onboarded: false};
    const account = await require('stripe')(process.env.STRIPE_SECRET_KEY).accounts.retrieve(info.stripe_account_id);
    const onboarded = !!account.details_submitted && account.capabilities?.transfers === 'active';
    await sb.from('payout_info').update({stripe_onboarded: onboarded, updated_at: new Date().toISOString()}).eq('user_id', user.id);
    return {onboarded};
  },

  async request_payout(sb, user) {
    const {affiliate, stripe, requests} = await state(sb, user);
    if (!affiliate) throw fail(403, 'Not an affiliate');
    if (!stripe.onboarded) throw fail(409, 'Connect Stripe first');
    if (!(affiliate.pending_payout > 0)) throw fail(409, 'No approved balance');
    if (requests.some(r => r.status === 'pending')) throw fail(409, 'A request is already pending');
    const r = await sb.from('payout_requests').insert({user_id: user.id, affiliate_id: affiliate.id, amount: affiliate.pending_payout, status: 'pending', created_at: new Date().toISOString()});
    if (r.error) throw r.error;
    await sb.from('notifications').insert({type: 'payout_request', user_id: user.id, title: 'Payout request', message: user.email + ' requested $' + affiliate.pending_payout, read: false});
  },

  async attach_referral(sb, user, req) {
    const {activeAffiliate, cookieCode} = require('../lib/referral');
    const aff = await activeAffiliate(sb, req.body?.code || cookieCode(req));
    if (!aff || aff.user_id === user.id) return;
    const {data: profile} = await sb.from('profiles').select('referred_by').eq('id', user.id).maybeSingle();
    if (profile?.referred_by) return;
    const {data: already} = await sb.from('referrals').select('id').eq('referred_user_id', user.id).maybeSingle();
    if (already) return;
    // Paid first, account created after: the order is already there, link it to the account instead of adding a second line.
    const {data: orders} = await sb.from('referrals').select('id').eq('affiliate_id', aff.id).eq('referred_email', user.email.toLowerCase()).is('referred_user_id', null);
    if (orders?.length) await sb.from('referrals').update({referred_user_id: user.id}).in('id', orders.map(r => r.id));
    // The commission is set when an order is paid, from what was bought.
    else await sb.from('referrals').insert({affiliate_id: aff.id, referred_user_id: user.id, referred_email: user.email.toLowerCase(), status: 'registered', commission: null});
    await sb.from('profiles').update({referred_by: aff.id}).eq('id', user.id);
  }
};

module.exports = async function affiliate(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method === 'GET' && req.query?.rates) {
    try {
      const {accounting, 'formation-2': _, ...shown} = (await rates.read(db())).standard;
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60');
      return res.json(shown);
    } catch (error) { console.error('Affiliate rates error', error); return res.status(500).end(); }
  }
  const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) return res.status(401).end();
  try {
    const sb = db();
    const {data, error} = await sb.auth.getUser(token);
    if (error || !data.user) return res.status(401).end();
    if (req.method === 'GET') return res.json(await state(sb, data.user));
    if (req.method !== 'POST') return res.status(405).end();
    const action = actions[req.body?.action];
    if (!action) return res.status(400).json({error: 'Unknown action'});
    const result = await action(sb, data.user, req);
    return res.json({...(result || {}), ...(await state(sb, data.user))});
  } catch (error) {
    const status = error.status || 500;
    if (status >= 500) console.error('Affiliate API error', error);
    return res.status(status).json({error: status < 500 ? error.message : 'Server error'});
  }
};
