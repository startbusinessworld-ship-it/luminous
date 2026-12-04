const { createClient } = require('@supabase/supabase-js');

module.exports = async function saveProjectLead(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const input = req.body?.email;
  const email = typeof input === 'string' ? input.trim().toLowerCase() : '';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({saved:false});
  }
  try {
    const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {auth:{persistSession:false}});
    const {error} = await client.from('intake_leads').upsert({email}, {onConflict:'email', ignoreDuplicates:true});
    if (error) return res.status(503).json({saved:false});
    return res.status(200).json({saved:true});
  } catch {
    return res.status(503).json({saved:false});
  }
};
