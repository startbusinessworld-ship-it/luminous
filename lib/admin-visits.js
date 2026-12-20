// Site visits for /admin, counted by our own beacon (visit.js -> /api/track -> site_visits).
// Cloudflare Web Analytics stopped accepting the site's beacon, so it is no longer used here.
const {createClient} = require('@supabase/supabase-js');
const day = 86400000;
const iso = time => new Date(time).toISOString().slice(0, 10);
let snapshot;
const db = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {auth: {persistSession: false, autoRefreshToken: false}});

async function rows(view, columns, from) {
  const out = [];
  for (let offset = 0; ; offset += 1000) {
    const page = await db().from(view).select(columns).gte('day', from).order('day').range(offset, offset + 999);
    if (page.error) throw Error(page.error.message);
    out.push(...page.data);
    if (page.data.length < 1000) return out;
  }
}

async function readVisits() {
  if (snapshot && snapshot.until > Date.now()) return snapshot.value;
  const from = iso(Date.now() - 89 * day);
  let list;
  try { list = await rows('site_visits_daily', 'day,country,visits', from); } catch { return {available: false}; }
  const days = {}, countries = {};
  for (const r of list) {
    days[r.day] = (days[r.day] || 0) + r.visits;
    (countries[r.day] || (countries[r.day] = {}))[r.country] = r.visits;
  }
  // Counting started the first day a visit was recorded: earlier days are unknown, not zero.
  const first = list.length ? list[0].day : iso(Date.now());
  const value = {available: true, from: first, days, countries, source: 'site'};
  snapshot = {value, until: Date.now() + 120000};
  return value;
}
readVisits.rows = rows;
module.exports = readVisits;
