// Client accounting, server side. Clients come through /api/project-access?accounting=1, the team through /api/admin.
// Every query of a client is limited to the user id of their verified session.
const {createHash} = require('node:crypto');
const {createClient} = require('@supabase/supabase-js');
const M = require('../accounting-model.js');

const BUCKET = 'accounting', MAX_SIZE = 10 * 1024 * 1024, FILES_PER_MONTH = 100, READING_LIMIT = 90e3;
const MIMES = {'application/pdf': 'pdf', 'text/csv': 'csv', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp'};
const TAX = ['review', 'onshore', 'offshore_claim', 'offshore_confirmed'], FILING = ['none', 'preparing', 'audit', 'filed'];
const FILE_COLS = 'id,kind,file_name,mime,status,error,details,read_started_at,uploaded_at';
const LINE_COLS = 'id,file_id,line_date,description,amount,currency,category,flag,excluded,confirmed,created_at';

let client;
const db = () => client || (client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
  {auth: {persistSession: false, autoRefreshToken: false}}));
const fail = (status, message) => Object.assign(new Error(message), {status});
const must = ({data, error}) => { if (error) throw error; return data; };
const uuid = v => { if (typeof v !== 'string' || !/^[0-9a-f-]{36}$/i.test(v)) throw fail(400, 'id'); return v; };
const currency = v => { const c = String(v || '').trim().toUpperCase(); if (!/^[A-Z]{3}$/.test(c)) throw fail(400, 'currency'); return c; };
const amount = v => { const n = M.round(Number(v)); if (!Number.isFinite(n) || !n || Math.abs(n) > 1e12) throw fail(400, 'amount'); return n; };
const day = v => { const t = typeof v === 'string' && /^20\d\d-\d\d-\d\d$/.test(v) ? new Date(v + 'T00:00:00Z') : null; if (!t || isNaN(t) || t.toISOString().slice(0, 10) !== v) throw fail(400, 'date'); return v; };
const text = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

async function pages(query) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const data = must(await query().range(from, from + 999));
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

// ── Who has the service ──
const PRICE = 9900; // USD 99 per month, the same offer as with a company formation (api/project-checkout.js)
const stripe = () => require('stripe')(process.env.STRIPE_SECRET_KEY);
const live = new Map(); // Stripe subscription → {state, at}, running ones only
// {ok, ends}: running or not, and the day it stops if the client ended it. `fresh` asks Stripe again.
async function subscription(id, fresh) {
  const known = live.get(id);
  if (!fresh && known && Date.now() - known.at < 10 * 60e3) return known.state;
  try {
    const s = await stripe().subscriptions.retrieve(id), ok = ['active', 'trialing', 'past_due'].includes(s.status);
    const state = {id, ok, ends: ok && s.cancel_at ? new Date(s.cancel_at * 1000).toISOString().slice(0, 10) : null, unpaid: s.status === 'unpaid', pending: s.status === 'incomplete'};
    if (ok) live.set(id, {state, at: Date.now()}); else live.delete(id);
    return state;
  } catch (e) {
    if (e.statusCode === 404) return {id, ok: false, ends: null};
    return known?.state || {id, ok: true, ends: null}; // Stripe unavailable: do not lock a client out
  }
}
// The payment page the client opened last: once paid, its subscription is theirs. Nothing depends on the webhook.
async function settle(row) {
  if (!row?.stripe_checkout_id) return false;
  let session;
  try { session = await stripe().checkout.sessions.retrieve(row.stripe_checkout_id); }
  catch (e) { console.error('Accounting checkout unavailable', e.message); return false; }
  if (session.status !== 'complete' || !session.livemode || session.metadata?.user_id !== row.user_id) return false;
  const id = typeof session.subscription === 'string' ? session.subscription : session.subscription?.id;
  if (!id || id === row.stripe_subscription_id) return false;
  must(await db().from('accounting_clients').update({stripe_subscription_id: id, updated_at: new Date().toISOString()}).eq('user_id', row.user_id));
  row.stripe_subscription_id = id;
  return true;
}
async function profile(userId, {email, fresh} = {}) {
  const bought = () => db().from('project_payments').select('stripe_subscription_id').eq('live_mode', true).eq('accounting', 'monthly').not('stripe_subscription_id', 'is', null);
  const [row, mine, waiting] = await Promise.all([
    db().from('accounting_clients').select('*').eq('user_id', userId).maybeSingle().then(must),
    bought().eq('claimed_by', userId).then(must),
    // Bought with a formation under the same verified address, not attached to the account yet.
    email ? bought().is('claimed_by', null).ilike('email', email.trim().replace(/[\\%_]/g, c => '\\' + c)).then(must) : []
  ]);
  const read = () => Promise.all([...new Set([...mine, ...waiting, row || {}].map(s => s.stripe_subscription_id).filter(Boolean))].map(id => subscription(id, fresh)));
  let subs = await read();
  if (!subs.some(s => s.ok) && await settle(row)) subs = await read();
  const running = subs.filter(s => s.ok);
  return {access: !!row?.enabled || running.length > 0, enabled: !!row?.enabled, tax_status: row?.tax_status || 'review', filing_year: row?.filing_year || null, filing_status: row?.filing_status || 'none',
    subscription: running.length ? {ends: running.every(s => s.ends) ? running.map(s => s.ends).sort().pop() : null} : null, row, subs};
}
const shown = ({row, subs, ...p}) => p; // what the browser receives

// ── Monthly subscription, taken and stopped by the client ──
const billing = {
  // Stripe's payment page. The same page comes back while it is open, so two clicks or two tabs never make two subscriptions.
  async subscribe({user, profile: p}) {
    if (p.access) throw fail(409, 'subscribed');
    if (process.env.VERCEL_ENV === 'preview') throw fail(503, 'preview');
    const s = stripe(), last = p.row?.stripe_checkout_id;
    if (p.subs.some(x => x.pending)) throw fail(409, 'pending'); // the bank is still confirming the first payment
    const unpaid = p.subs.find(x => x.unpaid);
    if (unpaid) { // still exists at Stripe: pay what is due instead of starting a second one
      const {latest_invoice: due} = await s.subscriptions.retrieve(unpaid.id, {expand: ['latest_invoice']});
      if (due?.status === 'open' && due.hosted_invoice_url) return {url: due.hosted_invoice_url};
    }
    if (last) {
      const page = await s.checkout.sessions.retrieve(last);
      if (page.status === 'open' && page.url) return {url: page.url};
    }
    const back = 'https://www.luminoscorp.com/dashboard?tab=accounting', metadata = {kind: 'accounting', bookkeeping: 'monthly', user_id: user.id};
    const page = await s.checkout.sessions.create({
      mode: 'subscription', customer_email: user.email, billing_address_collection: 'required', adaptive_pricing: {enabled: false},
      line_items: [{quantity: 1, price_data: {currency: 'usd', unit_amount: PRICE, recurring: {interval: 'month'}, product_data: {name: 'Monthly accounting · Up to 30 transactions per month'}}}],
      metadata, subscription_data: {metadata}, success_url: back, cancel_url: back
    }, {idempotencyKey: 'luminos-accounting-' + createHash('sha256').update(JSON.stringify([user.id, last || null])).digest('hex')});
    must(await db().from('accounting_clients').upsert({user_id: user.id, stripe_checkout_id: page.id, updated_at: new Date().toISOString()}));
    return {url: page.url};
  },
  // No commitment: it runs until the end of the month already paid. Documents stay.
  stop: ctx => billing.ending(ctx, true),
  resume: ctx => billing.ending(ctx, false),
  async ending({user, profile: p}, cancel_at_period_end) {
    const running = p.subs.filter(x => x.ok);
    if (!running.length) throw fail(409, 'subscription');
    for (const x of running) await stripe().subscriptions.update(x.id, {cancel_at_period_end});
    return snapshot(user.id, await profile(user.id, {email: user.email, fresh: true}));
  }
};
// Accounts handed over for audit or filed can no longer be changed by the client.
const locked = (p, date) => ['audit', 'filed'].includes(p.filing_status) && p.filing_year && Number(date.slice(0, 4)) <= p.filing_year;

// ── Exchange rates (European Central Bank, free, no key, only a date is sent) ──
async function ratesFor(lines) {
  const needed = [...new Set(lines.filter(l => !M.PEGGED[l.currency]).map(l => M.monthOf(l.line_date)))];
  if (!needed.length) return {};
  const out = {}, today = new Date().toISOString().slice(0, 10);
  const stored = new Map(must(await db().from('accounting_rates').select('*').in('month', needed)).map(r => [r.month, r]));
  await Promise.all(needed.map(async month => {
    const row = stored.get(month);
    if (row) out[month] = row.rates;
    if (row && (row.final || Date.now() - Date.parse(row.updated_at) < 864e5)) return;
    const end = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7), 0)).toISOString().slice(0, 10), date = end < today ? end : today;
    try {
      const r = await fetch('https://api.frankfurter.dev/v1/' + date + '?base=USD', {signal: AbortSignal.timeout(4000)});
      if (!r.ok) return;
      const rates = Object.fromEntries(Object.entries((await r.json()).rates).filter(([, v]) => v > 0).map(([k, v]) => [k, 1 / v]));
      out[month] = rates;
      await db().from('accounting_rates').upsert({month, rates, final: end < today, updated_at: new Date().toISOString()});
    } catch { /* kept out of the totals and shown as not converted until the next visit */ }
  }));
  return out;
}

async function snapshot(userId, p) {
  p ||= await profile(userId);
  const [files, lines] = await Promise.all([
    pages(() => db().from('accounting_files').select(FILE_COLS).eq('user_id', userId).neq('status', 'uploading').order('uploaded_at', {ascending: false}).order('id')),
    pages(() => db().from('accounting_lines').select(LINE_COLS).eq('user_id', userId).order('line_date', {ascending: false}).order('id'))
  ]);
  return {...shown(p), files, lines: lines.map(l => ({...l, amount: Number(l.amount)})), rates: await ratesFor(lines)};
}

// ── Actions shared by the client and the team ──
const own = async (table, id, userId, cols = '*') => {
  const row = must(await db().from(table).select(cols).eq('id', uuid(id)).eq('user_id', userId).maybeSingle());
  if (!row) throw fail(404, 'missing');
  return row;
};
const guard = (ctx, date) => { if (!ctx.team && locked(ctx.profile, date)) throw fail(409, 'locked'); };

// A category chosen once also goes to the other movements with the same label that nobody has sorted yet.
async function sameLabel(ctx, line, category) {
  const {labelKey} = require('./accounting-reader'), key = labelKey(line.description);
  if (!key) return;
  const others = await pages(() => db().from('accounting_lines').select(LINE_COLS).eq('user_id', ctx.userId).eq('confirmed', false).order('id'));
  const ids = others.filter(l => l.id !== line.id && l.flag !== 'duplicate' && labelKey(l.description) === key && (l.amount > 0 === line.amount > 0 || M.EXPENSE.includes(category) && M.EXPENSE.includes(l.category))
    && (ctx.team || M.EXPENSE.includes(l.category) && !locked(ctx.profile, l.line_date))).map(l => l.id);
  for (let i = 0; i < ids.length; i += 100) must(await db().from('accounting_lines').update({category, confirmed: true, flag: null}).in('id', ids.slice(i, i + 100)));
}

const actions = {
  // 1. The browser gets a one-time link and sends the file straight to the private storage.
  async upload(ctx, b) {
    if (!MIMES[b.mime]) throw fail(400, 'type');
    if (!(b.size > 0 && b.size <= MAX_SIZE)) throw fail(400, 'size');
    const since = new Date(Date.now() - 30 * 864e5).toISOString();
    const {count, error} = await db().from('accounting_files').select('id', {count: 'exact', head: true}).eq('user_id', ctx.userId).gte('uploaded_at', since);
    if (error) throw error;
    if (count >= FILES_PER_MONTH) throw fail(429, 'too_many');
    const id = crypto.randomUUID(), storage_path = ctx.userId + '/' + id + '.' + MIMES[b.mime];
    must(await db().from('accounting_files').insert({id, user_id: ctx.userId, kind: 'statement', file_name: text(b.name, 160) || 'document', file_size: Math.round(b.size), mime: b.mime, storage_path}));
    const {signedUrl} = must(await db().storage.from(BUCKET).createSignedUploadUrl(storage_path));
    return {id, url: signedUrl};
  },

  // 2. Read it now: the answer already holds the new figures.
  async read(ctx, b) {
    const file = await own('accounting_files', b.id, ctx.userId);
    if (file.status === 'read') return {};
    if (file.status === 'reading' && Date.now() - Date.parse(file.read_started_at) < READING_LIMIT) throw fail(409, 'busy');
    const started = new Date().toISOString();
    let claim = db().from('accounting_files').update({status: 'reading', error: null, read_started_at: started}).eq('id', file.id).eq('status', file.status);
    if (file.read_started_at) claim = claim.eq('read_started_at', file.read_started_at);
    if (!must(await claim.select('id')).length) throw fail(409, 'busy');
    const done = values => db().from('accounting_files').update(values).eq('id', file.id).then(must);
    try {
      const blob = must(await db().storage.from(BUCKET).download(file.storage_path));
      const buffer = Buffer.from(await blob.arrayBuffer());
      const sha256 = createHash('sha256').update(buffer).digest('hex');
      const twin = must(await db().from('accounting_files').select('id').eq('user_id', ctx.userId).eq('sha256', sha256).eq('status', 'read').limit(1));
      if (twin.length) { await actions.remove(ctx, {id: file.id}); return {notice: 'duplicate'}; }
      const existing = await pages(() => db().from('accounting_lines').select(LINE_COLS).eq('user_id', ctx.userId).order('id'));
      const {read, labelKey} = require('./accounting-reader');
      const learned = Object.fromEntries(existing.filter(l => l.confirmed).map(l => [labelKey(l.description), l.category]));
      const result = await read({buffer, mime: file.mime, month: M.previousMonth(Date.now()), currency: b.currency, learned});
      if (result.lines.some(l => !ctx.team && locked(ctx.profile, l.line_date))) { await done({status: 'failed', error: 'locked', sha256}); return {}; }
      const lines = M.markDuplicates(result.lines, existing).map(l => ({...l, user_id: ctx.userId, file_id: file.id}));
      for (let i = 0; i < lines.length; i += 500) must(await db().from('accounting_lines').insert(lines.slice(i, i + 500)));
      await done({status: 'read', kind: result.document_type, sha256, details: result.details});
      return {};
    } catch (e) {
      await db().from('accounting_lines').delete().eq('file_id', file.id);
      if (!e.reason) console.error('Accounting reading error', e.message);
      await done({status: 'failed', error: e.reason || 'server'});
      return {};
    }
  },

  // The client says what an expense was. It only moves between expense categories, so no total changes.
  async category(ctx, b) {
    const old = await own('accounting_lines', b.id, ctx.userId, LINE_COLS);
    if (!M.EXPENSE.includes(b.category) || !M.EXPENSE.includes(old.category) || old.flag === 'duplicate') throw fail(400, 'category');
    guard(ctx, old.line_date);
    must(await db().from('accounting_lines').update({category: b.category, confirmed: true, flag: null}).eq('id', old.id));
    await sameLabel(ctx, old, b.category);
    return {};
  },

  // Team only: correct a line. A category chosen once is reused for the same label.
  async line(ctx, b) {
    const old = await own('accounting_lines', b.id, ctx.userId, LINE_COLS);
    const next = {};
    if (b.line_date !== undefined) next.line_date = day(b.line_date);
    if (b.amount !== undefined) next.amount = amount(b.amount);
    if (b.excluded !== undefined) { next.excluded = !!b.excluded; next.flag = null; }
    if (b.category !== undefined) {
      if (!M.CATEGORIES.includes(b.category)) throw fail(400, 'category');
      Object.assign(next, {category: b.category, confirmed: true});
      await sameLabel(ctx, old, b.category);
      if (old.flag === 'unsure') next.flag = null;
    }
    if (!Object.keys(next).length) throw fail(400, 'empty');
    must(await db().from('accounting_lines').update(next).eq('id', old.id));
    return {};
  },

  // Team only: a movement that is in no document.
  async add(ctx, b) {
    const row = {user_id: ctx.userId, file_id: null, line_date: day(b.line_date), description: text(b.description, 200) || '—', amount: amount(b.amount), currency: currency(b.currency), category: b.category, confirmed: true};
    if (!M.CATEGORIES.includes(row.category)) throw fail(400, 'category');
    must(await db().from('accounting_lines').insert(row));
    return {};
  },

  async remove(ctx, b) {
    const file = await own('accounting_files', b.id, ctx.userId);
    const lines = await pages(() => db().from('accounting_lines').select(LINE_COLS).eq('file_id', file.id).order('id'));
    for (const l of lines) guard(ctx, l.line_date);
    must(await db().storage.from(BUCKET).remove([file.storage_path]));
    must(await db().from('accounting_files').delete().eq('id', file.id)); // its lines go with it
    // A movement set aside because this file already held it counts again.
    const kept = lines.filter(l => l.flag !== 'duplicate');
    if (kept.length) {
      const twins = await pages(() => db().from('accounting_lines').select(LINE_COLS).eq('user_id', ctx.userId).eq('flag', 'duplicate').order('id'));
      for (const l of kept) {
        const i = twins.findIndex(t => M.same({...t, amount: Number(t.amount)}, {...l, amount: Number(l.amount)}));
        if (i >= 0) must(await db().from('accounting_lines').update({flag: null, excluded: false}).eq('id', twins.splice(i, 1)[0].id));
      }
    }
    return {};
  },

  async removeLine(ctx, b) {
    const line = await own('accounting_lines', b.id, ctx.userId, LINE_COLS);
    if (line.file_id) throw fail(400, 'file_line');
    must(await db().from('accounting_lines').delete().eq('id', line.id));
    return {};
  }
};

const CLIENT = ['upload', 'read', 'remove', 'category'];
async function run(ctx, body) {
  const action = Object.hasOwn(actions, body?.do) && (ctx.team || CLIENT.includes(body.do)) && actions[body.do];
  if (!action) throw fail(400, 'action');
  const result = await action(ctx, body);
  return body.do === 'upload' ? result : {...result, ...await snapshot(ctx.userId, ctx.team ? undefined : ctx.profile)};
}

// ── Client ──
async function clientApi(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (!['GET', 'POST'].includes(req.method)) return res.status(405).end();
  const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) return res.status(401).end();
  try {
    const {data, error} = await db().auth.getUser(token);
    if (error || !data.user?.email_confirmed_at) return res.status(401).end();
    const user = data.user, money = ['subscribe', 'stop', 'resume'].includes(req.body?.do) && req.method === 'POST' && req.body.do;
    const p = await profile(user.id, {email: user.email, fresh: req.method === 'GET' || !!money});
    if (req.method === 'GET') return res.json(p.access ? await snapshot(user.id, p) : {access: false, pending: p.subs.some(x => x.pending), ended: p.subs.length > 0});
    if (money) return res.json(await billing[money]({user, profile: p}));
    if (!p.access) return res.status(403).json({error: 'access'});
    return res.json(await run({userId: user.id, profile: p}, req.body));
  } catch (e) {
    if (!e.status) console.error('Accounting error', e.message);
    return res.status(e.status || 503).json({error: e.status ? e.message : 'server'});
  }
}

// ── Team ──
// Months closed by the team. Empty before SUPABASE-CRM.sql.
const closedMonths = userId => pages(() => { const q = db().from('accounting_months').select('*').order('user_id').order('month'); return userId ? q.eq('user_id', userId) : q; }).catch(() => []);
const closedMap = rows => Object.fromEntries(rows.map(r => [r.month, r.closed_at]));
const admin = {
  async list() {
    const months = M.lastMonths(Date.now(), 12);
    const [rows, subs, files, flagged, recent, closed] = await Promise.all([
      pages(() => db().from('accounting_clients').select('*').order('user_id')),
      pages(() => db().from('project_payments').select('claimed_by,stripe_subscription_id').eq('accounting', 'monthly').eq('live_mode', true).not('claimed_by', 'is', null).order('stripe_session_id')),
      pages(() => db().from('accounting_files').select('user_id,status,uploaded_at').neq('status', 'uploading').order('id')),
      pages(() => db().from('accounting_lines').select('user_id').eq('flag', 'unsure').order('id')),
      pages(() => db().from('accounting_lines').select('user_id,line_date,flag,file_id,created_at').gte('line_date', months[0]).order('id')),
      closedMonths()
    ]);
    const out = new Map();
    const at = id => out.get(id) || out.set(id, {user_id: id, enabled: false, subscribed: false, tax_status: 'review', filing_status: 'none', filing_year: null, files: 0, failed: 0, unsure: 0, last: null}).get(id);
    for (const {stripe_checkout_id, stripe_subscription_id, ...r} of rows) Object.assign(at(r.user_id), r);
    // Paid but not back on the site yet: the payment page tells.
    await Promise.all(rows.map(async r => { if (!(r.stripe_subscription_id && (await subscription(r.stripe_subscription_id)).ok)) await settle(r); }));
    const paid = [...subs.map(s => [s.claimed_by, s.stripe_subscription_id]), ...rows.map(r => [r.user_id, r.stripe_subscription_id])];
    await Promise.all(paid.map(async ([id, sub]) => { if (sub && (await subscription(sub)).ok) at(id).subscribed = true; }));
    for (const f of files) { const c = at(f.user_id); c.files++; if (f.status === 'failed') c.failed++; if (!c.last || f.uploaded_at > c.last) c.last = f.uploaded_at; }
    for (const l of flagged) at(l.user_id).unsure++;
    const group = list => { const m = new Map(); for (const r of list) m.has(r.user_id) ? m.get(r.user_id).push(r) : m.set(r.user_id, [r]); return id => m.get(id) || []; };
    const filesOf = group(files), linesOf = group(recent), closedOf = group(closed);
    for (const c of out.values()) Object.assign(c, {months: M.monthsOf(linesOf(c.user_id), closedMap(closedOf(c.user_id))), since: M.firstMonth(filesOf(c.user_id), linesOf(c.user_id), Date.now())});
    return {clients: [...out.values()], price: PRICE / 100};
  },
  async sheet(userId) {
    const [sheet, closed] = await Promise.all([snapshot(uuid(userId)), closedMonths(userId)]);
    return {...sheet, closed: closedMap(closed)};
  },
  // The team checked a month: it leaves the list of work until a new movement arrives.
  async close(b) {
    const row = {user_id: uuid(b.user_id), month: day(b.month)};
    if (!row.month.endsWith('-01')) throw fail(400, 'month');
    if (b.closed) must(await db().from('accounting_months').upsert({...row, closed_at: new Date().toISOString(), closed_by: text(b.author, 80) || null}));
    else must(await db().from('accounting_months').delete().eq('user_id', row.user_id).eq('month', row.month));
    return admin.sheet(row.user_id);
  },
  async fileUrl(id) {
    const file = must(await db().from('accounting_files').select('storage_path,file_name').eq('id', uuid(id)).maybeSingle());
    if (!file) throw fail(404, 'missing');
    return {url: must(await db().storage.from(BUCKET).createSignedUrl(file.storage_path, 120)).signedUrl};
  },
  async settings(b) {
    const row = {user_id: uuid(b.user_id), updated_at: new Date().toISOString()};
    if (b.enabled !== undefined) row.enabled = !!b.enabled;
    if (b.tax_status !== undefined) { if (!TAX.includes(b.tax_status)) throw fail(400, 'tax'); row.tax_status = b.tax_status; }
    if (b.filing_status !== undefined) {
      if (!FILING.includes(b.filing_status) || !(b.filing_year > 2000 && b.filing_year < 2100)) throw fail(400, 'filing');
      Object.assign(row, {filing_status: b.filing_status, filing_year: Math.round(b.filing_year)});
    }
    must(await db().from('accounting_clients').upsert(row));
    return {};
  },
  run: async b => { await run({userId: uuid(b.user_id), team: true}, b); return admin.sheet(b.user_id); }
};
module.exports = {clientApi, admin, locked};
