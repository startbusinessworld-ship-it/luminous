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
    if(req.query?.funnel==='1') return res.json(await require('../lib/admin-funnel')());
    const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
      {auth:{persistSession:false, autoRefreshToken:false}});
    const {payments, past: history} = await require('../lib/site-payments')(db);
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
