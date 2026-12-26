// Emails to the team: right away for a payment, a submitted file or a China / visa request, and one summary every morning.
// Off until an address is saved in /admin > Équipe et accès (admin_settings.team_email).
const {createClient} = require('@supabase/supabase-js');
const M = require('../admin-model.js');

const ADMIN = 'https://www.luminoscorp.com/admin', DIGEST_HOUR = 0; // UTC = 8:00 in Hong Kong
let client;
const db = () => client || (client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
  {auth: {persistSession: false, autoRefreshToken: false}}));
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
const address = async () => (await db().from('admin_settings').select('value').eq('key', 'team_email').maybeSingle()).data?.value || null;

function message(subject, lines, email) {
  const url = ADMIN + (email ? '#/client/' + encodeURIComponent(M.norm(email)) : '#/a-faire');
  return {subject, text: [...lines, '', url].join('\n'), html: `<div style="font:16px/1.5 Arial,sans-serif;color:#15233b;max-width:560px"><h2 style="font-size:19px;margin:0 0 12px">${esc(subject)}</h2>${lines.map(l => `<p style="margin:0 0 8px">${esc(l)}</p>`).join('')}<p style="margin:18px 0 0"><a href="${esc(url)}" style="color:#D91E43;font-weight:bold">${email ? 'Ouvrir la fiche' : 'Ouvrir le tableau de bord'}</a></p></div>`};
}
// Never throws: an alert must not block a payment or a client's file.
async function alert(subject, lines, email, key) {
  try {
    const to = process.env.RESEND_API_KEY && await address();
    if (to) await require('./client-emails').deliver(to, message(subject, lines.filter(Boolean), email), key && 'luminos-team-' + key);
  } catch (error) { console.error('Team alert not sent', error.message); }
}
// Summary of what waits today. Pure. null when there is nothing to say.
function digest(todos, now = Date.now()) {
  const urgent = todos.filter(t => t.priority === 1);
  if (!urgent.length) return null;
  const line = t => '• ' + t.title + (t.client ? ' · ' + (t.client.name || t.client.email) : '');
  return {subject: 'Aujourd’hui : ' + urgent.length + (urgent.length > 1 ? ' actions urgentes' : ' action urgente'), lines: [...urgent.slice(0, 25).map(line), ...(urgent.length > 25 ? ['… et ' + (urgent.length - 25) + ' autres.'] : [])]};
}
async function morning(now = Date.now()) {
  if (new Date(now).getUTCHours() !== DIGEST_HOUR || !await address()) return;
  const data = await require('./admin-crm').load(), {payments} = await require('./site-payments')(db());
  const d = digest(M.todos(M.buildClients(data, payments), data, now), now);
  if (d) await alert(d.subject, d.lines, null, 'digest-' + M.isoDay(now));
}
module.exports = {alert, morning, digest};
