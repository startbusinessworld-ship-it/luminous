const {createClient} = require('@supabase/supabase-js');
const reminderEmail = require('./reminder-email');
const {randomUUID} = require('node:crypto');
const db = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {auth:{persistSession:false}});
const rows = client => client.from('application_reminders');
const validKey = value => typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value);
function checked(result) { if (result.error) throw result.error; return result.data; }
async function register(client, email, activity, allowed) {
  if (!allowed) {
    checked(await rows(client).update({stopped:true}).eq('email',email));
    return;
  }
  checked(await rows(client).upsert({email,activity}, {onConflict:'email',ignoreDuplicates:true}));
}
async function checkoutStarted(email, session) {
  checked(await rows(db()).update({session_id:session.id,dispatch_key:randomUUID(),due_at:new Date(Date.now()+29*60000).toISOString()})
    .eq('email',email.trim().toLowerCase()).is('sent_at',null).eq('stopped',false));
}
async function handle(req,res) {
  res.setHeader('Cache-Control','no-store');
  const resume = req.query.action === 'resume';
  const key = req.body?.key;
  if (!validKey(key)) return res.status(400).end();
  const client = db();
  const row = checked(await rows(client).select('*').eq(resume?'token':'dispatch_key',key).maybeSingle());
  if (!row || row.stopped) return res.status(404).end();
  if (resume) return res.json({email:row.email,activity:row.activity});
  if (row.sent_at || new Date(row.due_at)>new Date()) return res.status(204).end();
  const paid = checked(await client.from('project_payments').select('stripe_session_id').eq('live_mode',true)
    .ilike('email',row.email.replace(/[\\%_]/g, character => '\\' + character)).gte('recorded_at',row.started_at).limit(1));
  let url = 'https://www.luminoscorp.com/start#resume=' + row.token;
  if (paid.length) {
    checked(await rows(client).update({stopped:true}).eq('dispatch_key',key));
    return res.status(204).end();
  }
  if (row.session_id) {
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.retrieve(row.session_id);
    if (session.status !== 'open' || session.payment_status !== 'unpaid' || !session.url) {
      checked(await rows(client).update({stopped:true}).eq('dispatch_key',key));
      return res.status(204).end();
    }
    url=session.url;
  }
  const current = checked(await rows(client).select('dispatch_key').eq('dispatch_key',key).eq('stopped',false).is('sent_at',null).maybeSingle());
  if (!current) return res.status(204).end();
  const message = reminderEmail(Boolean(row.session_id),url);
  const delivery = await fetch('https://api.resend.com/emails',{method:'POST',headers:{
    Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'luminos-reminder-'+row.token
  },body:JSON.stringify({from:'Luminos <confirmations@luminoscorp.com>',reply_to:'contact.winchine@gmail.com',to:row.email,...message})});
  if (!delivery.ok) return res.status(503).end();
  checked(await rows(client).update({sent_at:new Date().toISOString()}).eq('token',row.token));
  return res.status(204).end();
}
module.exports = {register,checkoutStarted,handle};
