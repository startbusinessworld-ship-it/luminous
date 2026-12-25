// News from Hong Kong by e-mail: addresses left over the opening film (newsletter.js). They have their own table,
// SUPABASE-NEWSLETTER.sql, and are NOT prospects: nothing here starts the follow-ups of lib/lead-followups.js.
const {createClient} = require('@supabase/supabase-js');
const LANGS = ['en', 'fr', 'es', 'zh'];
const text = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
let client;
const rows = () => (client || (client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
  {auth: {persistSession: false, autoRefreshToken: false}}))).from('newsletter_subscribers');

// The row to save, or null when the address is not one.
function subscriber(body = {}) {
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  const lang = text(body.lang, 8).slice(0, 2).toLowerCase();
  return {email, lang: LANGS.includes(lang) ? lang : 'en', page: text(body.page, 120) || null};
}

async function subscribe(req, res) {
  const row = subscriber(req.body);
  if (!row) return res.status(400).json({saved: false});
  // Field hidden from people: a robot filled it in, and learns nothing.
  if (text(req.body.website, 200)) return res.status(200).json({saved: true});
  // Subscribing again after leaving puts the address back; the first date and the unsubscribe link stay.
  const {error} = await rows().upsert({...row, unsubscribed_at: null}, {onConflict: 'email'});
  if (error) console.error('Newsletter error', error.message);
  // The table is not there yet (SUPABASE-NEWSLETTER.sql): the visitor is told that the address was not kept.
  const soon = ['PGRST205', '42P01'].includes(error?.code);
  return res.status(error ? 503 : 200).json({saved: !error, ...(soon && {soon})});
}

// Unsubscribe link for the letters. GET only shows a button (link scanners only GET), POST unsubscribes.
async function unsubscribe(req, res) {
  const token = req.query?.t;
  const page = (title, body) => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Luminos</title></head><body style="margin:0;background:#eff1f5;font-family:Arial,Helvetica,sans-serif;color:#15233b"><div style="max-width:460px;margin:60px auto;background:#fff;border-top:6px solid #ac1535;border-radius:12px;padding:28px"><p style="margin:0;font-size:24px;font-weight:bold">Luminos</p><h1 style="font-size:24px">${title}</h1>${body}</div></body></html>`;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (typeof token !== 'string' || !/^[0-9a-f-]{36}$/i.test(token)) return res.status(400).send(page('Invalid link', '<p>This unsubscribe link is not valid.</p>'));
  if (req.method === 'POST') {
    const {error} = await rows().update({unsubscribed_at: new Date().toISOString()}).eq('token', token).is('unsubscribed_at', null);
    if (error) throw error;
    return res.status(200).send(page('You are unsubscribed', '<p>You will not receive our news any more. / Vous ne recevrez plus nos actualités.</p>'));
  }
  return res.status(200).send(page('Unsubscribe', `<p>Stop receiving news from Luminos? / Ne plus recevoir les actualités de Luminos ?</p><form method="post" action="/api/project-lead?action=newsletter-unsubscribe&amp;t=${token}"><button style="padding:14px 20px;background:#a51535;border:0;border-radius:7px;color:#fff;font-weight:bold;font-size:16px;cursor:pointer">Unsubscribe / Se désabonner</button></form>`));
}
module.exports = {subscribe, subscriber, unsubscribe};
