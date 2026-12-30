const { createClient } = require('@supabase/supabase-js');

const reminders = require('../lib/application-reminders');

module.exports = async function saveProjectLead(req, res) {
  if (req.query?.action === 'unsubscribe' && ['GET','POST'].includes(req.method)) {
    try { return await require('../lib/lead-followups').unsubscribe(req,res); }
    catch { return res.status(503).end(); }
  }
  if (req.query?.action === 'newsletter-unsubscribe' && ['GET','POST'].includes(req.method)) {
    try { return await require('../lib/newsletter').unsubscribe(req,res); }
    catch { return res.status(503).end(); }
  }
  if (req.query?.action === 'indexnow' && req.method === 'GET') {
    try { return await require('../lib/indexnow').status(req,res); }
    catch { return res.status(503).end(); }
  }
  if (req.method !== 'POST') return res.status(405).end();
  if (req.query?.action === 'followups') {
    try { return await require('../lib/lead-followups').handle(req,res); }
    catch (error) { console.error('Follow-ups error', error); return res.status(503).end(); }
  }
  if (['deliver','resume'].includes(req.query?.action)) {
    try { return await reminders.handle(req,res); }
    catch { return res.status(503).end(); }
  }
  if (req.body?.kind === 'newsletter') {
    try { return await require('../lib/newsletter').subscribe(req,res); }
    catch { return res.status(503).json({saved:false}); }
  }
  if (req.body?.kind === 'guide') {
    try { return await require('../lib/newsletter').guide(req,res); }
    catch { return res.status(503).json({saved:false}); }
  }
  if (req.body?.kind === 'enquiry') return saveEnquiry(req, res);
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

// Contact form of the service pages (/hong-kong, /china, /china-visa): the message opens in WhatsApp,
// and a copy is saved here so the team sees the request in the admin.
const SERVICES = ['hong_kong', 'china', 'china_visa'];
const field = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
async function saveEnquiry(req, res) {
  const body = req.body || {};
  const email = field(body.email, 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({saved:false});
  const row = {
    email, name: field(body.name, 120) || null, phone: field(body.phone, 40) || null,
    service: SERVICES.includes(body.service) ? body.service : 'hong_kong',
    topic: field(body.topic, 120) || null, message: field(body.message, 2000) || null,
    page: field(body.page, 120) || null, lang: field(body.lang, 8) || null
  };
  try {
    const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {auth:{persistSession:false}});
    const {error} = await client.from('enquiries').insert(row);
    if (!error && ['china', 'china_visa'].includes(row.service)) await require('../lib/team-alerts').alert('Nouvelle demande : ' + (row.service === 'china' ? 'société en Chine' : 'visa pour la Chine'),
      [[row.name, row.email, row.phone].filter(Boolean).join(' · '), row.message], row.email);
    return res.status(error ? 503 : 200).json({saved:!error});
  } catch {
    return res.status(503).json({saved:false});
  }
}
