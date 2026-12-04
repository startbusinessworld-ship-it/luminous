const authorize = require('../lib/admin-session');
const {createClient} = require('@supabase/supabase-js');

module.exports = async function adminPayments(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (!authorize(req,res)) return;
  try {
    const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
      {auth:{persistSession:false, autoRefreshToken:false}});
    const payments = [];
    for (let offset = 0; ; offset += 500) {
      const page = await db.from('project_payments')
        .select('email,company_name,claimed_by,recorded_at')
        .eq('live_mode',true).order('recorded_at',{ascending:false}).order('stripe_session_id')
        .range(offset,offset+499);
      if (page.error) return res.status(503).end();
      payments.push(...page.data);
      if (page.data.length < 500) break;
    }
    return res.json({payments});
  } catch {
    return res.status(503).end();
  }
};
