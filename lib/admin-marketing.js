// Marketing and blog figures for /admin: where the visits of the last 30 days come from and on which page they arrive
// (site_visits, filled by visit.js), plus the size of the e-mail list. Numbers only: no address leaves this file.
const {createClient} = require('@supabase/supabase-js');
const DAY = 864e5, PAGE = 1000, MAX = 60;
const AI = {'chatgpt.com': 'ChatGPT', 'chat.openai.com': 'ChatGPT', 'gemini.google.com': 'Gemini', 'perplexity.ai': 'Perplexity', 'copilot.microsoft.com': 'Copilot', 'claude.ai': 'Claude', 'chat.deepseek.com': 'DeepSeek', 'grok.com': 'Grok', 'chat.mistral.ai': 'Mistral'};
const SOCIAL = /(^|\.)(instagram|facebook|youtube|tiktok|linkedin|pinterest|twitter|x|reddit|threads)\.(com|net)$|^(youtu\.be|t\.co|lnkd\.in|pin\.it)$/;
const SEARCH = /(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|yahoo\.com|ecosia\.org|qwant\.com|yandex\.[a-z]+|baidu\.com|brave\.com|startpage\.com)$/;
const UTM = {google_ads: 'google-ads', adwords: 'google-ads', meta_ads: 'meta-ads', meta: 'meta-ads', email: 'emails', newsletter: 'emails', luminos_email: 'emails', whatsapp: 'whatsapp', wa: 'whatsapp', gbp: 'gbp', google_business: 'gbp', partner: 'partner',
  instagram: 'social', ig: 'social', facebook: 'social', fb: 'social', youtube: 'social', tiktok: 'social', linkedin: 'social', pinterest: 'social'};
const ai = host => AI[host] || AI[host.replace(/^www\./, '')] || null;

function channel(referrer, utm) {
  const host = String(referrer || '').toLowerCase(), tag = String(utm || '').toLowerCase();
  if (UTM[tag]) return UTM[tag];
  if (ai(tag) || ai(host)) return 'geo';
  if (/^(mail\.google\.com|outlook\.(live|office)\.com|mail\.yahoo\.com|com\.google\.android\.gm)$/.test(host)) return 'emails';
  if (/^(wa\.me|web\.whatsapp\.com|api\.whatsapp\.com|l\.wl\.co)$/.test(host)) return 'whatsapp';
  if (host === 'business.google.com') return 'gbp';
  if (SOCIAL.test(host)) return 'social';
  if (SEARCH.test(host)) return 'seo';
  return 'direct';
}
// The same page with or without .html, a final slash or an anchor.
const page = path => '/' + String(path || '').split(/[?#\s]/)[0].replace(/^\/+|\/+$/g, '').replace(/\.html$/, '').replace(/^index$/, '');

function summarise(rows) {
  const out = {total: rows.length, channels: {}, pages: {}, assistants: {}, landing: {}};
  for (const r of rows) {
    const key = channel(r.referrer, r.utm), path = page(r.path), c = out.channels;
    c[key] = (c[key] || 0) + 1;
    out.pages[path] = (out.pages[path] || 0) + 1;
    const l = out.landing[key] ||= {}; l[path] = (l[path] || 0) + 1;
    if (key === 'geo') { const name = ai(String(r.utm || '').toLowerCase()) || ai(String(r.referrer || '').toLowerCase()); out.assistants[name] = (out.assistants[name] || 0) + 1; }
  }
  for (const k in out.landing) out.landing[k] = Object.entries(out.landing[k]).sort((a, b) => b[1] - a[1]).slice(0, 20);
  return out;
}

let cached;
async function report(now = Date.now(), db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {auth: {persistSession: false, autoRefreshToken: false}})) {
  if (cached && cached.until > now) return cached.value;
  const from = new Date(now - 30 * DAY).toISOString();
  const good = r => { if (r.error) throw r.error; return r; };
  const visits = (async () => {
    const {count} = good(await db.from('site_visits').select('id', {count: 'exact', head: true}).gte('created_at', from));
    const pages = Math.min(MAX, Math.ceil(count / PAGE)), rows = [];
    for (let i = 0; i < pages; i += 8) { // newest first: past MAX pages, the oldest visits are left out
      const part = await Promise.all(Array.from({length: Math.min(8, pages - i)}, (_, k) => db.from('site_visits').select('path,referrer,utm').gte('created_at', from).order('id', {ascending: false}).range((i + k) * PAGE, (i + k + 1) * PAGE - 1)));
      for (const r of part) rows.push(...good(r).data);
    }
    const first = good(await db.from('site_visits').select('created_at').order('id').limit(1)).data[0];
    return {...summarise(rows), since: first?.created_at || null, partial: count > rows.length};
  })();
  const counted = filter => filter(db.from('newsletter_subscribers').select('email', {count: 'exact', head: true})).then(r => good(r).count);
  const list = Promise.all([counted(q => q.is('unsubscribed_at', null)), counted(q => q.is('unsubscribed_at', null).gte('created_at', from)), counted(q => q.not('unsubscribed_at', 'is', null))]);
  const [v, n] = await Promise.allSettled([visits, list]);
  const value = {visits: v.status === 'fulfilled' ? v.value : null, list: n.status === 'fulfilled' ? {active: n.value[0], fresh: n.value[1], left: n.value[2]} : null};
  if (value.visits && value.list) cached = {until: now + 300000, value};
  return value;
}
module.exports = Object.assign(report, {channel, page, summarise});
