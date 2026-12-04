const { createClient } = require('@supabase/supabase-js');

const reminders = require('../lib/application-reminders');

module.exports = async function saveProjectLead(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (['deliver','resume'].includes(req.query?.action)) {
    try { return await reminders.handle(req,res); }
    catch { return res.status(503).end(); }
  }
  const input = req.body?.email;
  const email = typeof input === 'string' ? input.trim().toLowerCase() : '';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({saved:false});
  }
  try {
    const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {auth:{persistSession:false}});
    const {error} = await client.from('intake_leads').upsert({email}, {onConflict:'email', ignoreDuplicates:true});
    if (error) return res.status(503).json({saved:false});
    const activity = req.body.activity;
    if (typeof activity === 'string' && activity.trim() && activity.length <= 400) {
      await reminders.register(client,email,activity.trim(),req.body.reminder === true);
    }
    return res.status(200).json({saved:true});
  } catch {
    return res.status(503).json({saved:false});
  }
};
