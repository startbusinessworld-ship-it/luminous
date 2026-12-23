// The client's companies and their annual renewal. Clients come through /api/project-access?companies=1.
// Dates come from admin-model.js, the same code as the admin screens. Every query is limited to the verified user.
const {createHash} = require('node:crypto');
const {createClient} = require('@supabase/supabase-js');
const M = require('../admin-model.js');
const sitePayments = require('./site-payments');
const creation = require('./creation');

const PRICE = 99000; // USD 990 per year, Hong Kong companies only. China is on quote.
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
    db().from('documents').select('id,user_id,dossier_id,name,type,file_name,status,uploaded_at').eq('user_id', user.id).then(must),
    db().from('official_documents').select('id,user_id,dossier_id,doc_type,name,file_name,created_at').eq('user_id', user.id).then(must),
    db().from('crm_clients').select('*').eq('email', email).maybeSingle().then(must),
    db().from('renewals').select('*').eq('email', email).then(must),
    sitePayments(db(), {id: user.id, email})
  ]);
  const own = payments.map(p => ({...p, claimed_by: user.id}));
  const c = M.buildClients({profiles: [{...profile, id: user.id, email}], dossiers, documents, official, crmClients: crm ? [crm] : [], payments: own}, own)
    .find(x => x.key === email);
  return {c, renewals};
}

const docOut = d => ({id: d.id, type: d.type, name: d.name, file: d.file_name, status: d.status || 'received', at: d.uploaded_at});
const officialOut = d => ({id: d.id, type: d.doc_type, name: d.name, file: d.file_name, at: d.created_at});

function renewalOf(x, renewals, now = Date.now()) {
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
    price: x.service === 'china' ? null : PRICE / 100, paid_at: s.phase === 'paid' ? day(x.renewalPaid.at) : null,
    docs, changes: row?.changes || '', submitted_at: row?.submitted_at || null};
}

function view({c, renewals}) {
  return {
    creation: creation.view(c),
    companies: c.companies.map(x => ({
      id: x.id, name: x.name, service: x.service, stage: x.stage, paid: !!x.formation || x.dossier?.product_type === 'renewal',
      documents: x.documents.filter(d => !d.superseded).map(docOut), official: x.official.map(officialOut), renewal: renewalOf(x, renewals)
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
    if (!['open', 'late'].includes(renewal.phase) || !renewal.price) throw fail(409, 'closed');
    const secret = process.env.STRIPE_SECRET_KEY || '', preview = process.env.VERCEL_ENV === 'preview';
    if (preview && !/^(sk|rk)_test_/.test(secret)) throw fail(503, 'preview');
    const base = preview ? 'https://' + process.env.VERCEL_URL : 'https://www.luminoscorp.com';
    // The affiliate who brought the client also earns the renewal commission shown in the programme.
    const referral = await require('./referral').checkoutCode(c.payments.map(p => p.referral_code).filter(Boolean).pop());
    const params = {
      mode: 'payment', customer_email: c.key, billing_address_collection: 'required', adaptive_pricing: {enabled: false},
      locale: LANGS.includes(body.lang) ? body.lang : 'auto',
      line_items: [{quantity: 1, price_data: {currency: 'usd', unit_amount: PRICE, product_data: {name: 'Hong Kong company renewal · 1 year' + (x.name ? ' · ' + x.name : '')}}}],
      metadata: {luminos_invoice: 'v1', product_type: 'renewal', plan: 'renewal', years: '1', activity: 'Annual renewal', bookkeeping: 'none', user_id: user.id,
        renewal_due: renewal.due, ...(x.id && {dossier_id: x.id}), ...(x.name && {company_name: x.name.slice(0, 200)}), ...(referral && {referral_code: referral})},
      success_url: base + '/dashboard?tab=renewal&session_id={CHECKOUT_SESSION_ID}', cancel_url: base + '/dashboard?tab=renewal'
    };
    // Two clicks (or two tabs) on the same day open the same payment page, so nobody pays twice.
    const idempotencyKey = 'luminos-renewal-' + createHash('sha256').update(JSON.stringify([params, day(Date.now())])).digest('hex');
    const session = await require('stripe')(secret).checkout.sessions.create(params, {idempotencyKey});
    return {url: session.url};
  }
};

// Back from Stripe: record the payment now instead of waiting for the webhook.
async function confirm(user, id) {
  if (typeof id !== 'string' || !/^cs_(test|live)_[a-zA-Z0-9]+$/.test(id)) throw fail(400, 'session');
  const session = await require('stripe')(process.env.STRIPE_SECRET_KEY).checkout.sessions.retrieve(id);
  if (session.metadata?.user_id !== user.id || !['renewal', 'formation-1', 'formation-2'].includes(session.metadata.plan)) throw fail(404, 'session');
  if (session.payment_status !== 'paid') return false;
  await require('./project-payment')(session, {notify: false});
  return true;
}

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
    if (body?.do === 'confirm') pending = !await confirm(user, body.session_id);
    let state = await load(user);
    if (body && body.do !== 'confirm') {
      const create = Object.hasOwn(creation.actions, body.do) && creation.actions[body.do];
      const action = Object.hasOwn(actions, body.do) && actions[body.do];
      const x = state.c.companies.find(y => y.id === (body.company || null));
      if (!create && (!action || !x)) throw fail(400, 'action');
      const out = create ? await create({db: db(), user, c: state.c, langs: LANGS}, body) : await action({...state, user, x, renewal: renewalOf(x, state.renewals)}, body);
      if (out) return res.json(out);
      state = await load(user);
    }
    return res.json({...view(state), ...(pending && {pending})});
  } catch (e) {
    if (!e.status) console.error('Companies error', e.message);
    return res.status(e.status || 503).json({error: e.status ? e.message : 'server'});
  }
}

module.exports = {clientApi, view, renewalOf, PRICE};
