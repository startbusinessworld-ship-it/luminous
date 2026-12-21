// Admin CRM API. Every call needs the admin session cookie set by /api/admin-payments.
// GET  /api/admin?r=data            → everything the admin screens need (no file contents)
// GET  /api/admin?r=file&t=..&id=.. → one document's file (data URL)
// POST /api/admin {action,...}      → CRM changes, document review, affiliate commissions and Stripe payouts
const {session, signIn} = require('../lib/admin-session');
// Actions an employee (staff) session may not use.
const ADMIN_ONLY = new Set(['followup_settings', 'pay_payout', 'reject_payout', 'referral_status', 'set_staff_password', 'set_admin_password']);
const crm = require('../lib/admin-crm');

module.exports = async function admin(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(503).end();
  let who;
  try { who = await session(req); } catch { return res.status(503).end(); }
  if (!who) return res.status(401).json({error: 'session'});
  try {
    if (req.method === 'GET' && req.query?.r === 'data') return res.json({...await crm.load(), role: who.role});
    if (req.method === 'GET' && req.query?.r === 'file') {
      const file = await crm.file(req.query.t, req.query.id);
      return file ? res.json(file) : res.status(404).end();
    }
    if (req.method === 'POST') {
      if (!String(req.headers['content-type'] || '').startsWith('application/json')) return res.status(415).end();
      const body = req.body || {};
      const action = crm.actions[body.action];
      if (!action) return res.status(400).json({error: 'Unknown action'});
      if (ADMIN_ONLY.has(body.action) && who.role !== 'admin') return res.status(403).json({error: 'Réservé à l\'admin'});
      const result = await action(body) ?? {ok: true};
      if (result.signIn) await signIn(res, 'admin'); // keep this admin signed in with the new password
      const {signIn: _, ...out} = result;
      return res.json(Object.keys(out).length ? out : {ok: true});
    }
    return res.status(405).end();
  } catch (error) {
    const status = error.status || 500;
    if (status >= 500) console.error('Admin API error', error);
    return res.status(status).json({error: status < 500 ? error.message : 'Server error'});
  }
};
