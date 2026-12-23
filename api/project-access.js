const {createClient} = require('@supabase/supabase-js');

module.exports = async function projectAccess(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET' && req.query?.invoice) return require('../lib/luminos-invoice').download(req,res);
  if (req.method === 'GET' && req.query?.invoices === '1') return require('../lib/client-invoices')(req,res);
  if (req.query?.companies === '1') return require('../lib/companies').clientApi(req,res);
  if (req.query?.accounting === '1') return require('../lib/accounting').clientApi(req,res);
  if (req.method !== 'POST') return res.status(405).end();
  const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) return res.status(401).end();
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
    {auth:{persistSession:false, autoRefreshToken:false}});
  const {data, error} = await db.auth.getUser(token);
  if (error || !data.user?.email_confirmed_at) return res.status(401).end();
  const result = await db.rpc('attach_luminos_payment', {customer_id:data.user.id, verified_email:data.user.email});
  if (result.error) return res.status(503).end();
  if (!result.data) return res.json({paid:false});
  const password = await db.rpc('luminos_needs_password', {customer_id:data.user.id});
  if (password.error) return res.status(503).end();
  return res.json({paid:true, needsPassword:password.data});
};
