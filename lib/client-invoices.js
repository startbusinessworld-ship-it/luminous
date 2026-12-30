const {createClient} = require('@supabase/supabase-js');
const history = require('./admin-stripe-history');

module.exports = async function clientInvoices(req, res, adminEmail) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET') return res.status(405).end();
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
    {auth:{persistSession:false, autoRefreshToken:false}});
  let email = adminEmail;
  let owner;
  if (email === undefined) {
    const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
    if (!token) return res.status(401).end();
    const {data,error} = await db.auth.getUser(token);
    if (error || !data.user?.email_confirmed_at) return res.status(401).end();
    email = data.user.email;
    owner = data.user.id;
  }
  if (typeof email !== 'string' || !email.trim()) return res.status(400).end();
  const address = email.trim().toLowerCase();
  try {
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    const sessions = new Set();
    const denied = new Set();
    // Escape wildcard characters before the case-insensitive exact email lookup.
    const pattern = address.replace(/[\\%_]/g, c => '\\' + c);
    const fields = 'stripe_session_id,claimed_by';
    const lookups = [db.from('project_payments').select(fields).eq('live_mode',true).ilike('email',pattern)];
    if (owner) lookups.push(db.from('project_payments').select(fields).eq('live_mode',true).eq('claimed_by',owner));
    for (const result of await Promise.all(lookups)) {
      if (result.error) throw result.error;
      for (const row of result.data) {
        if (owner && row.claimed_by && row.claimed_by !== owner) denied.add(row.stripe_session_id);
        else sessions.add(row.stripe_session_id);
      }
    }
    for (const order of (await history(address, true)).payments) {
      if (order.email === address && !denied.has(order.stripe_session_id)) sessions.add(order.stripe_session_id);
    }
    const invoices = new Map();
    function add(invoice) {
      if (invoice?.livemode && invoice.status === 'paid' && invoice.invoice_pdf) {
        invoices.set(invoice.id,{number:invoice.number,date:invoice.created,url:invoice.invoice_pdf});
      }
    }
    for (const id of sessions) {
      if (!/^cs_/.test(id)) continue; // a year paid automatically: read below with its subscription
      const session = await stripe.checkout.sessions.retrieve(id,{expand:['invoice']});
      if (!session.livemode || session.payment_status !== 'paid') continue;
      add(session.invoice);
      if (!session.invoice && session.mode === 'payment' && session.metadata?.luminos_invoice === 'v1') {
        const local = require('./luminos-invoice');
        invoices.set(id,{number:local.number(id),date:session.created,url:local.link(id)});
      }
      if (session.subscription) {
        for await (const invoice of stripe.invoices.list({subscription:session.subscription,status:'paid',limit:100})) add(invoice);
      }
    }
    // Accounting subscriptions taken in the client space.
    let ids = owner ? [owner] : [];
    if (!owner) {
      const profiles = await db.from('profiles').select('id').ilike('email',pattern);
      if (profiles.error) throw profiles.error;
      ids = profiles.data.map(row => row.id);
    }
    const plans = await db.from('accounting_clients').select('stripe_subscription_id').in('user_id',ids).not('stripe_subscription_id','is',null);
    if (plans.error) throw plans.error;
    for (const {stripe_subscription_id:subscription} of plans.data) {
      for await (const invoice of stripe.invoices.list({subscription,status:'paid',limit:100})) add(invoice);
    }
    return res.json({invoices:[...invoices.values()].sort((a,b)=>b.date-a.date)});
  } catch {
    return res.status(503).json({error:'Invoices temporarily unavailable'});
  }
};
