// Renewal emails: 3 months and 1 month before each company's date, until it is paid. Off until switched on in
// /admin > Renouvellements (admin_settings.renewals_since). Runs once a day from the hourly follow-up job.
const M = require('../admin-model.js');
const F = require('../followup-texts.js');
const {createClient} = require('@supabase/supabase-js');

const HOUR = 8; // UTC
const MAX_PER_RUN = 40;
let client;
const db = () => client || (client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
  {auth: {persistSession: false, autoRefreshToken: false}}));
const must = ({data, error}) => { if (error) throw error; return data; };

async function run(now = Date.now()) {
  if (new Date(now).getUTCHours() !== HOUR || !process.env.RESEND_API_KEY) return {sent: 0};
  const on = must(await db().from('admin_settings').select('value').eq('key', 'renewals_since').maybeSingle());
  if (!on) return {sent: 0, skipped: 'off'};
  const data = await require('./admin-crm').load();
  const rows = must(await db().from('renewals').select('*'));
  const {payments, past} = await require('./site-payments')(db());
  if (past.audit.refundsRead === false) return {sent: 0, skipped: 'refunds'}; // never write to someone who was refunded
  let sent = 0, failed = 0;
  for (const {x, step, row} of M.renewalEmails(M.buildClients(data, payments), rows, now).slice(0, MAX_PER_RUN)) {
    try {
      const saved = row || must(await db().from('renewals').insert({email: x.client.key, dossier_id: x.id, due_on: M.isoDay(x.renewalAt)}).select().single());
      // The offers renew by themselves: the email only asks for the documents, unless the client stopped the automatic payment.
      const yearly = x.subscription && await require('./yearly').state(x.subscription, true);
      const message = F.renewalEmail({auto: !!yearly?.ok && !yearly.ends, lang: M.clientLang(x.client), name: x.client.name, company: x.name, due: x.renewalAt, estimated: x.renewalEstimated, china: x.service === 'china', address: x.client.key});
      const response = await fetch('https://api.resend.com/emails', {method: 'POST', headers: {
        Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json', 'Idempotency-Key': `luminos-renewal-${saved.id}-${step}`
      }, body: JSON.stringify({from: 'Luminos <confirmations@luminoscorp.com>', reply_to: 'contact.winchine@gmail.com', to: x.client.key, ...message})});
      if (!response.ok) throw new Error('Resend ' + response.status);
      must(await db().from('renewals').update({emails: {...saved.emails, [step]: new Date(now).toISOString()}}).eq('id', saved.id));
      await db().from('crm_notes').insert({email: x.client.key, kind: 'email', author: 'Relance auto',
        body: 'Email automatique : renouvellement' + (x.name ? ' de ' + x.name : '') + ' (' + (step === 'm3' ? '3 mois' : '1 mois') + ' avant)'});
      sent++;
    } catch (error) { failed++; console.error('Renewal email failed', step, error.message); }
  }
  return {sent, failed};
}
module.exports = {run};
