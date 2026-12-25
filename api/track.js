import { createClient } from '@supabase/supabase-js';
import { activeAffiliate, refCookie } from '../lib/referral.js';

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|pingdom|monitor|curl|wget|python|axios|node-fetch/i;
const STEPS = ['page', 'activity', 'email', 'country', 'other', 'address', 'plan', 'payment', 'paid'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const clip = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '') || null;

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).end();

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};

  // Site visit (visit.js). Stored for the admin dashboard: day, country, landing page, source.
  if (body.visit) {
    if (BOT.test(req.headers['user-agent'] || '')) return res.status(204).end();
    try {
      const SB = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {auth: {persistSession: false}});
      const country = String(req.headers['x-vercel-ip-country'] || '').toUpperCase();
      await SB.from('site_visits').insert({
        country: /^[A-Z]{2}$/.test(country) ? country : null,
        path: clip(body.path, 200), referrer: clip(body.ref, 120), utm: clip(body.utm, 60)
      });
    } catch (err) { console.error('Visit error:', err.message); }
    return res.status(204).end();
  }

  // Step of the Hong Kong purchase (visit.js, resume.js). See lib/admin-funnel.js.
  if (body.step) {
    if (BOT.test(req.headers['user-agent'] || '') || process.env.VERCEL_ENV === 'preview') return res.status(204).end();
    if (!STEPS.includes(body.step) || typeof body.run !== 'string' || !UUID.test(body.run)) return res.status(400).end();
    try {
      const SB = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {auth: {persistSession: false}});
      const {error} = await SB.from('funnel_steps').upsert({
        run: body.run, step: body.step,
        lang: ['en', 'fr', 'es', 'zh'].includes(body.lang) ? body.lang : null,
        device: ['mobile', 'desktop'].includes(body.device) ? body.device : null
      }, {onConflict: 'run,step', ignoreDuplicates: true});
      if (error) throw error;
    } catch (err) { console.error('Step error:', err.message); }
    return res.status(204).end();
  }

  if (!body.code) return res.status(400).json({ error: 'No code' });

  try {
    const SB = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const aff = await activeAffiliate(SB, body.code);

    if (aff) res.setHeader('Set-Cookie', refCookie(aff.referral_code, req.headers.host));
    // `again`: same visitor, same link (page reloaded, language changed). The click is already counted.
    if (aff && !body.again) {
      await SB.from('affiliates')
        .update({ clicks: (aff.clicks || 0) + 1 })
        .eq('id', aff.id);
    }

    res.status(200).json({ ok: true });
  } catch(err) {
    console.error('Track error:', err.message);
    res.status(500).json({ error: err.message });
  }
}
