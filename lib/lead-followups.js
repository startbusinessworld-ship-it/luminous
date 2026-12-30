// Automatic prospect follow-ups (emails at D+1, D+3, D+7 after the first contact) and the review
// request once a file is complete. Called every hour by Supabase pg_cron (SUPABASE-LEAD-FOLLOWUPS.sql)
// through POST /api/project-lead?action=followups with the secret stored in admin_settings.followup_key.
// WhatsApp follow-ups are sent by the team from the admin (To do), with the same texts.
const {createClient} = require('@supabase/supabase-js');
const {timingSafeEqual} = require('node:crypto');
const M = require('../admin-model.js');
const F = require('../followup-texts.js');

const SITE = 'https://www.luminoscorp.com';
const MAX_PER_RUN = 40;
// Old prospects: a few per hour and per day, so the address used for client emails keeps its good reputation.
const OLD_PER_RUN = 5, OLD_PER_DAY = 40;
let client;
const db = () => client || (client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
  {auth: {persistSession: false, autoRefreshToken: false}}));
const checked = result => { if (result.error) throw result.error; return result.data; };
const rows = () => db().from('lead_followups');
const validUuid = v => typeof v === 'string' && /^[0-9a-f-]{36}$/i.test(v);

async function settings() {
  const data = checked(await db().from('admin_settings').select('key,value').in('key', ['followup_key', 'followups_since', 'review_url', 'old_leads_since']));
  return Object.fromEntries(data.map(r => [r.key, r.value]));
}

const sameSecret = (a, b) => typeof a === 'string' && typeof b === 'string' && a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// Who should get what now. Pure: used by the job and by the tests.
function plan(clients, followups, {since, reviewUrl, now = Date.now()}) {
  const out = [];
  const start = M.time(since);
  if (!start) return out;
  const byEmail = new Map((followups || []).map(f => [f.email, f]));
  for (const c of clients) {
    if (c.archived || c.stage === 'lost') continue;
    const f = byEmail.get(c.key) || {};
    if (f.stopped_at || f.unsubscribed_at) continue;
    const info = {email: c.key, name: c.name, lang: c.enquiries[0]?.lang || f.lang || 'en', service: c.service || c.enquiries[0]?.service || 'hong_kong'};
    if (c.stage === 'lead' && !c.isPaid && !c.affiliate?.joined_at && c.createdAt && c.createdAt >= start) {
      const step = F.dueStep(c.createdAt, now, f.email_sent || {});
      if (step) out.push({...info, step});
    } else if (c.stage === 'completed' && reviewUrl && !f.review_email_at && c.stageChangedAt && c.stageChangedAt >= start && now - c.stageChangedAt < 30 * F.DAY) {
      out.push({...info, step: 'review'});
    }
  }
  return out;
}

// Prospects from before the follow-ups, most recent first. Off until old_leads_since is set. Pure, like plan().
// Owner's choice (30 Dec 2026): only those who arrived since 1 September. Earlier ones need a new yes from the owner.
const OLD_FROM = Date.parse('2026-09-01T00:00:00Z');
function planOld(clients, followups, {since, enabled, now = Date.now()}) {
  if (!enabled || !M.time(since)) return [];
  const byEmail = new Map((followups || []).map(f => [f.email, f]));
  const today = (followups || []).filter(f => now - M.time(f.email_sent?.old) < F.DAY).length;
  return clients.map(c => ({...c, followup: byEmail.get(c.key)})).filter(c => c.createdAt >= OLD_FROM && M.oldLead(c, {since}, now))
    .sort((a, b) => b.createdAt - a.createdAt).slice(0, Math.max(0, Math.min(OLD_PER_RUN, OLD_PER_DAY - today)))
    .map(c => ({email: c.key, name: c.name, lang: c.enquiries[0]?.lang || F.phoneLang(c.phone) || 'en', step: 'old'}));
}

// Any paid Stripe checkout for this address stops the follow-ups (payments made outside the site flow).
async function paidOnStripe(email) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return false;
  const stripe = require('stripe')(key);
  const list = await stripe.checkout.sessions.list({customer_details: {email}, limit: 20});
  return list.data.some(s => s.livemode && s.payment_status === 'paid' && s.amount_total > 0);
}

async function send(item, token, reviewUrl) {
  const unsubscribeUrl = `${SITE}/api/project-lead?action=unsubscribe&t=${token}`;
  const message = F.email(item.step, {...item, reviewUrl, unsubscribeUrl});
  const response = await fetch('https://api.resend.com/emails', {method: 'POST', headers: {
    Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json',
    'Idempotency-Key': `luminos-followup-${token}-${item.step}`
  }, body: JSON.stringify({
    from: 'Luminos <confirmations@luminoscorp.com>', reply_to: 'contact.winchine@gmail.com', to: item.email, ...message,
    headers: {'List-Unsubscribe': `<${unsubscribeUrl}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click'}
  })});
  if (!response.ok) throw Object.assign(new Error('Resend ' + response.status), {refused: [400, 422].includes(response.status)});
}

async function run() {
  const config = await settings();
  if (!config.followups_since || !process.env.RESEND_API_KEY) return {sent: 0, skipped: 'off'};
  const crm = require('./admin-crm');
  const data = await crm.load();
  const followups = checked(await rows().select('*'));
  const clients = M.buildClients(data, data.payments);
  const todo = plan(clients, followups, {since: config.followups_since, reviewUrl: config.review_url}).slice(0, MAX_PER_RUN)
    .concat(planOld(clients, followups, {since: config.followups_since, enabled: config.old_leads_since}));
  const byEmail = new Map(followups.map(f => [f.email, f]));
  let sent = 0, stopped = 0, failed = 0;
  for (const item of todo) {
    try {
      let row = byEmail.get(item.email);
      if (!row) row = checked(await rows().upsert({email: item.email, lang: F.pickLang(item.lang)}, {onConflict: 'email'}).select().single());
      if (item.step !== 'review' && await paidOnStripe(item.email)) {
        checked(await rows().update({stopped_at: new Date().toISOString(), stop_reason: 'paid'}).eq('email', item.email));
        stopped++; continue;
      }
      await send(item, row.token, config.review_url);
      const at = new Date().toISOString();
      const update = item.step === 'review' ? {review_email_at: at} : {email_sent: {...(row.email_sent || {}), [item.step]: at}};
      checked(await rows().update({...update, updated_at: at}).eq('email', item.email));
      await db().from('crm_notes').insert({email: item.email, kind: 'email', author: 'Relance auto',
        body: item.step === 'review' ? 'Email automatique : demande d\'avis' : item.step === 'old' ? 'Email automatique : ancien prospect' : 'Email automatique : relance J+' + item.step.slice(1)});
      sent++;
    } catch (error) {
      failed++;
      // An address the mail service refuses for good must not hold up the next old prospects.
      if (item.step === 'old' && error.refused) await rows().update({stopped_at: new Date().toISOString(), stop_reason: 'refused'}).eq('email', item.email);
      console.error('Follow-up failed', item.step, error.message);
    }
  }
  let guide;
  try { guide = await require('./guide-followups').run({db: db(), clients, followups, paid: paidOnStripe}); }
  catch (error) { console.error('Guide follow-ups error', error.message); }
  return {sent, stopped, failed, due: todo.length, guide};
}

async function handle(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const config = await settings();
  if (!sameSecret(req.body?.key, config.followup_key)) return res.status(403).end();
  const result = await run();
  try { result.renewals = await require('./renewal-reminders').run(); }
  catch (error) { console.error('Renewal reminders error', error.message); }
  try { result.clients = await require('./client-emails').run(); }
  catch (error) { console.error('Client emails error', error.message); }
  try { await require('./team-alerts').morning(); }
  catch (error) { console.error('Morning summary error', error.message); }
  return res.json(result);
}

// Unsubscribe link of the emails. GET shows a confirmation button (link scanners only GET), POST unsubscribes.
const PAGE = (title, body, form) => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Luminos</title></head>
<body style="margin:0;background:#eff1f5;font-family:Arial,Helvetica,sans-serif;color:#15233b"><div style="max-width:460px;margin:60px auto;background:#fff;border-top:6px solid #ac1535;border-radius:12px;padding:28px">
<p style="margin:0;font-size:24px;font-weight:bold">Luminos</p><h1 style="font-size:24px">${title}</h1><p style="line-height:24px">${body}</p>${form || ''}</div></body></html>`;
async function unsubscribe(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  const token = req.query?.t;
  if (!validUuid(token)) return res.status(400).send(PAGE('Invalid link', 'This unsubscribe link is not valid.'));
  if (req.method === 'POST') {
    checked(await rows().update({unsubscribed_at: new Date().toISOString()}).eq('token', token).is('unsubscribed_at', null));
    return res.status(200).send(PAGE('You are unsubscribed', 'You will not receive any more follow-up emails from Luminos. / Vous ne recevrez plus d’emails de relance de Luminos.'));
  }
  return res.status(200).send(PAGE('Unsubscribe', 'Stop receiving follow-up emails from Luminos? / Ne plus recevoir les emails de relance de Luminos ?',
    `<form method="post" action="/api/project-lead?action=unsubscribe&amp;t=${token}"><button style="padding:14px 20px;background:#a51535;border:0;border-radius:7px;color:#fff;font-weight:bold;font-size:16px;cursor:pointer">Unsubscribe / Se désabonner</button></form>`));
}

module.exports = {handle, unsubscribe, plan, planOld, run};
