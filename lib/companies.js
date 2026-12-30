// The client's companies and their annual renewal. Clients come through /api/project-access?companies=1.
// Dates come from admin-model.js, the same code as the admin screens. Every query is limited to the verified user.
const {createHash} = require('node:crypto');
const {createClient} = require('@supabase/supabase-js');
const M = require('../admin-model.js');
const sitePayments = require('./site-payments');
const creation = require('./creation');
const info = require('./client-info');

const {ofBookkeeping, checkout} = require('./plans');
const yearly = require('./yearly');

// One year, official fees included, Hong Kong companies only: the price of the offer the client has. China is on quote.
const offerOf = x => ofBookkeeping(x.bookkeeping)[1];
const DOCS = ['renewal_passport', 'renewal_selfie', 'renewal_address_proof'];
const LANGS = ['en', 'fr', 'es', 'zh'];

let client;
const db = () => client || (client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
  {auth: {persistSession: false, autoRefreshToken: false}}));
const fail = (status, message) => Object.assign(new Error(message), {status});
const must = ({data, error}) => { if (error) throw error; return data; };
const day = t => t ? M.isoDay(t) : null;

async function load(user) {
  const email = user.email.trim().toLowerCase(), mine = table => db().from(table).select('*').eq('user_id', user.id);
  const [profile, dossiers, documents, official, crm, renewals, {payments}] = await Promise.all([
    db().from('profiles').select('*').eq('id', user.id).maybeSingle().then(must),
    mine('dossiers').then(must),
    db().from('documents').select('id,user_id,dossier_id,name,type,file_name,status,uploaded_at,reject_reason,reject_note').eq('user_id', user.id).then(must),
    db().from('official_documents').select('id,user_id,dossier_id,doc_type,name,file_name,created_at').eq('user_id', user.id).then(must),
    db().from('crm_clients').select('*').eq('email', email).maybeSingle().then(must),
    db().from('renewals').select('*').eq('email', email).then(must),
    sitePayments(db(), {id: user.id, email})
  ]);
  const own = payments.map(p => ({...p, claimed_by: user.id}));
  const c = M.buildClients({profiles: [{...profile, id: user.id, email}], dossiers, documents, official, crmClients: crm ? [crm] : [], payments: own}, own)
    .find(x => x.key === email);
  // Is the yearly payment of each company still running?
  const auto = new Map(await Promise.all((c?.companies || []).filter(x => x.subscription).map(async x => [x.subscription, await yearly.state(x.subscription, true)])));
  return {c, renewals, auto};
}

const docOut = d => ({id: d.id, type: d.type, name: d.name, file: d.file_name, status: d.status || 'received', at: d.uploaded_at, ...(d.status === 'rejected' && {reason: d.reject_reason || null, note: d.reject_note || null})});
const officialOut = d => ({id: d.id, type: d.doc_type, name: d.name, file: d.file_name, at: d.created_at});

function renewalOf(x, renewals, auto, now = Date.now()) {
  if (['lead', 'lost'].includes(x.stage)) return {phase: 'none'};
  if (!['hong_kong', 'renewal', 'china'].includes(x.service)) return {phase: 'none'};
  if (x.unsure) return {phase: 'unknown'};
  const s = M.renewalStatus(x, now);
  const row = s.due && M.renewalRow(renewals, x, s.due);
  // Documents of this renewal: the ones sent since a little before it opened.
  const since = s.due ? M.addMonths(s.due, -4) : Infinity, docs = {};
  for (const d of x.documents.slice().sort((a, b) => M.time(a.uploaded_at) - M.time(b.uploaded_at)))
    if (DOCS.includes(d.type) && M.time(d.uploaded_at) >= since) docs[d.type.slice(8)] = docOut(d);
  return {phase: s.phase, due: day(s.due), opens: day(s.opens), next: day(s.next), estimated: x.renewalEstimated,
    price: x.service === 'china' ? null : offerOf(x).amount / 100, bookkeeping: offerOf(x).bookkeeping, paid_at: s.phase === 'paid' ? day(x.renewalPaid.at) : null,
    // Taken automatically: `on`, the day it stops if the client ended it, and Stripe's page when a payment was refused.
    auto: auto?.get(x.subscription)?.ok ? {on: !auto.get(x.subscription).ends, ends: auto.get(x.subscription).ends, charge: auto.get(x.subscription).next, url: auto.get(x.subscription).url || null} : null,
    docs, changes: row?.changes || '', submitted_at: row?.submitted_at || null};
}

function view({c, renewals, auto}) {
  return {
    creation: creation.view(c), profile: info.profileView(c),
    companies: c.companies.map(x => ({
      id: x.id, name: x.name, service: x.service, stage: x.stage, paid: !!x.formation || x.dossier?.product_type === 'renewal',
      documents: x.documents.filter(d => !d.superseded).map(docOut), official: x.official.map(officialOut), renewal: renewalOf(x, renewals, auto), info: info.companyInfo(x)
    })),
    unassigned: c.unassigned.map(d => d.table === 'documents' ? docOut(d) : {...officialOut(d), official: true})
  };
}

const actions = {
  // The client finished sending their renewal documents.
  async submit({c, renewals, x, renewal}, body) {
    if (!['open', 'late', 'paid'].includes(renewal.phase)) throw fail(409, 'closed');
    if (!DOCS.every(d => renewal.docs[d.slice(8)] && renewal.docs[d.slice(8)].status !== 'rejected')) throw fail(400, 'documents');
    const changes = typeof body.changes === 'string' ? body.changes.trim().slice(0, 2000) : '', submitted_at = new Date().toISOString();
    const row = M.renewalRow(renewals, x, M.time(renewal.due));
    must(await (row ? db().from('renewals').update({changes, submitted_at}).eq('id', row.id)
      : db().from('renewals').insert({email: c.key, dossier_id: x.id, due_on: renewal.due, changes, submitted_at})));
    await db().from('crm_notes').insert({email: c.key, kind: 'document', author: 'Client',
      body: 'Dossier de renouvellement envoyé' + (x.name ? ' (' + x.name + ')' : '') + '. ' + (changes ? 'Changements signalés : ' + changes : 'Aucun changement signalé.')});
  },

  // Stripe page for one year, only while the renewal is open.
  async pay({c, user, x, renewal}, body) {
    if (!['open', 'late'].includes(renewal.phase) || !renewal.price || renewal.auto) throw fail(409, 'closed');
    const secret = process.env.STRIPE_SECRET_KEY || '', preview = process.env.VERCEL_ENV === 'preview';
    if (preview && !/^(sk|rk)_test_/.test(secret)) throw fail(503, 'preview');
    const base = preview ? 'https://' + process.env.VERCEL_URL : 'https://www.luminoscorp.com';
    // The affiliate who brought the client also earns the renewal commission shown in the programme.
    const referral = await require('./referral').checkoutCode(c.payments.map(p => p.referral_code).filter(Boolean).pop());
    const [plan, offer] = ofBookkeeping(x.bookkeeping), title = 'Hong Kong company renewal \u00b7 ' + offer.name + (x.name ? ' \u00b7 ' + x.name : '');
    const metadata = {product_type: 'renewal', plan: 'renewal', activity: 'Annual renewal', user_id: user.id, renewal_due: renewal.due,
      ...(x.id && {dossier_id: x.id}), ...(x.name && {company_name: x.name.slice(0, 200)}), ...(referral && {referral_code: referral})};
    const params = {
      // A company that had an automatic renewal gets a new one. The older clients keep paying one year at a time.
      ...(x.subscription ? checkout(plan, body.lang, title, metadata) : {mode: 'payment', metadata: {luminos_invoice: 'v1', years: '1', bookkeeping: offer.bookkeeping, ...metadata},
        line_items: [{quantity: 1, price_data: {currency: 'usd', unit_amount: offer.amount, product_data: {name: title + ' \u00b7 1 year'}}}]}),
      customer_email: c.key, billing_address_collection: 'required', adaptive_pricing: {enabled: false}, locale: LANGS.includes(body.lang) ? body.lang : 'auto',
      success_url: base + '/dashboard?tab=renewal&session_id={CHECKOUT_SESSION_ID}', cancel_url: base + '/dashboard?tab=renewal'
    };
    // Two clicks (or two tabs) on the same day open the same payment page, so nobody pays twice.
    const idempotencyKey = 'luminos-renewal-' + createHash('sha256').update(JSON.stringify([params, day(Date.now())])).digest('hex');
    const session = await require('stripe')(secret).checkout.sessions.create(params, {idempotencyKey});
    return {url: session.url};
  },
  // The yearly payment of an offer: stopped at the end of the year already paid, or taken up again.
  async stop_renewal({x}) { await yearly.renew(x.subscription, false).catch(refused); },
  async resume_renewal({x}) { await yearly.renew(x.subscription, true).catch(refused); }
};
const refused = e => { throw e.status ? e : fail(503, 'stripe'); };

async function clientApi(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (!['GET', 'POST'].includes(req.method)) return res.status(405).end();
  const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) return res.status(401).end();
  try {
    const {data, error} = await db().auth.getUser(token), user = data?.user;
    if (error || !user?.email_confirmed_at) return res.status(401).end();
    const body = req.method === 'POST' ? req.body || {} : null;
    let pending = false;
    if (body?.do === 'confirm') pending = !await require('./claim-payment')(db(), user, body.session_id); // back from Stripe
    let state = await load(user);
    if (body && body.do !== 'confirm') {
      const own = {...creation.actions, ...info.actions}, create = Object.hasOwn(own, body.do) && own[body.do];
      const action = Object.hasOwn(actions, body.do) && actions[body.do];
      const x = state.c.companies.find(y => y.id === (body.company || null));
      if (!create && (!action || !x)) throw fail(400, 'action');
      const out = create ? await create({db: db(), user, c: state.c, langs: LANGS}, body) : await action({...state, user, x, renewal: renewalOf(x, state.renewals, state.auto)}, body);
      if (out) return res.json(out);
      state = await load(user);
    }
    return res.json({...view(state), ...(pending && {pending})});
  } catch (e) {
    if (!e.status) console.error('Companies error', e.message);
    return res.status(e.status || 503).json({error: e.status ? e.message : 'server'});
  }
}

module.exports = {clientApi, view, renewalOf};
