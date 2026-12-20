// Admin CRM API. Every call needs the admin session cookie set by /api/admin-payments.
// GET  /api/admin?r=data            → everything the admin screens need (no file contents)
// GET  /api/admin?r=file&t=..&id=.. → one document's file (data URL)
// POST /api/admin {action,...}      → CRM changes, document review, affiliate commissions and Stripe payouts
const {hasSession} = require('../lib/admin-session');
const crm = require('../lib/admin-crm');

module.exports = async function admin(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(503).end();
  if (!hasSession(req)) return res.status(401).json({error: 'session'});
  try {
    if (req.method === 'GET' && req.query?.r === 'data') return res.json(await crm.load());
    if (req.method === 'GET' && req.query?.r === 'file') {
      const file = await crm.file(req.query.t, req.query.id);
      return file ? res.json(file) : res.status(404).end();
    }
    if (req.method === 'POST') {
      if (!String(req.headers['content-type'] || '').startsWith('application/json')) return res.status(415).end();
      const body = req.body || {};
      const action = crm.actions[body.action];
      if (!action) return res.status(400).json({error: 'Unknown action'});
      return res.json(await action(body) ?? {ok: true});
    }
    return res.status(405).end();
  } catch (error) {
    const status = error.status || 500;
    if (status >= 500) console.error('Admin API error', error);
    return res.status(status).json({error: status < 500 ? error.message : 'Server error'});
  }
};
