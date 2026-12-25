// Where visitors stop in the Hong Kong purchase, for /admin.
// visit.js / resume.js -> /api/track -> funnel_steps -> view funnel_daily (SUPABASE-FUNNEL.sql).
const {rows} = require('./admin-visits');
const day = 86400000;

module.exports = async function readFunnel() {
  const from = new Date(Date.now() - 364 * day).toISOString().slice(0, 10);
  let list;
  try { list = await rows('funnel_daily', 'day,step,seen,stopped', from); } catch { return {available: false}; }
  return {available: true, from: list.length ? list[0].day : null, rows: list};
};
