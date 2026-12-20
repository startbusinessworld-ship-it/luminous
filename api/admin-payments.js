const stripeHistory = require('../lib/admin-stripe-history');
const authorize = require('../lib/admin-session');
const {createClient} = require('@supabase/supabase-js');

module.exports = async function adminPayments(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (!(await authorize(req,res))) return;
  try {
    if(req.query?.invoices==='1') {
      if(typeof req.query.email!=='string') return res.status(400).end();
      return require('../lib/client-invoices')(req,res,req.query.email);
    }
    if(req.query?.visits==='1') return res.json(await require('../lib/admin-visits')());
    const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
      {auth:{persistSession:false, autoRefreshToken:false}});
    const payments = [];
    for (let offset = 0; ; offset += 500) {
      const page = await db.from('project_payments')
        .select('stripe_session_id,email,company_name,claimed_by,recorded_at,amount_paid,currency,plan')
        .eq('live_mode',true).order('recorded_at',{ascending:false}).order('stripe_session_id')
        .range(offset,offset+499);
      if (page.error) return res.status(503).end();
      payments.push(...page.data);
      if (page.data.length < 500) break;
    }
    const history = await stripeHistory();
    const countries = new Map(history.payments.map(order => [order.stripe_session_id, order.country]));
    for (const p of payments) if (!p.country && countries.get(p.stripe_session_id)) p.country = countries.get(p.stripe_session_id);
    const recorded = new Set(payments.map(p => p.stripe_session_id));
    for (const order of history.payments) if (!recorded.has(order.stripe_session_id)) payments.push(order);
    // Older payment links carry no plan: tell HK renewals (990 USD) and 2-year formations apart by amount.
    const byAmount = {99000: 'renewal', 149000: 'formation-1', 249000: 'formation-2'};
    for (const p of payments) if (!p.plan && String(p.currency || 'usd').toLowerCase() === 'usd' && byAmount[p.amount_paid]) p.plan = byAmount[p.amount_paid];
    if(req.query?.acquisition==='1') {
      const sources=new Map(history.payments.map(order=>[order.stripe_session_id,order.acquisition_source]));
      const orders=payments.map(p=>({stripe_session_id:p.stripe_session_id,recorded_at:p.recorded_at,acquisition_source:sources.get(p.stripe_session_id)}));
      return res.json(await require('../lib/marketing-report')(db,orders));
    }
    const leads=await db.from('intake_leads').select('email,created_at').order('created_at',{ascending:false}).limit(8);
    return res.json({payments, audit:history.audit, leads:leads.error?null:leads.data});
  } catch {
    return res.status(503).end();
  }
};
