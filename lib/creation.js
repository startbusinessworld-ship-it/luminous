// A paid Hong Kong formation opens one company file. Clients cannot write in `dossiers`: everything goes through here,
// from the client space (lib/companies.js) and when a payment made there is recorded (lib/project-payment.js).
const {createHash} = require('node:crypto');
const M = require('../admin-model.js');
const {paidActivity} = require('./client-info');

const PLANS = {1: ['formation-1', 149000, 'Hong Kong company formation \u00b7 1 year'], 2: ['formation-2', 249000, 'Hong Kong company formation \u00b7 2 years']};
const FIELDS = {company_name: 200, company_name_2: 200, company_name_3: 200, business_activity: 2000};
const fail = (status, message) => Object.assign(new Error(message), {status});
const must = ({data, error}) => { if (error) throw error; return data; };
// Same payment, same id: the webhook, the return page and two tabs can never open two companies.
const idFor = session => createHash('sha256').update('luminos-dossier/' + session).digest('hex').replace(/^(.{8})(.{4}).(.{3}).(.{3})(.{12}).*$/, '$1-$2-4$3-8$4-$5');

// Opens the company paid by `payment`, in the file the client had started if there is one.
async function open(db, userId, payment, draft) {
  const row = {status: 'payment_confirmed', product_type: 'creation', amount_paid: payment.amount_paid, stripe_session_id: payment.stripe_session_id, updated_at: new Date().toISOString()};
  let id = draft?.id;
  if (id) must(await db.from('dossiers').update(row).eq('id', id).eq('user_id', userId));
  else {
    id = idFor(payment.stripe_session_id);
    const {error} = await db.from('dossiers').insert({id, user_id: userId, company_name: payment.company_name || null, order_date: payment.recorded_at || new Date().toISOString(), ...row});
    if (error && error.code !== '23505') throw error;
  }
  must(await db.from('project_payments').update({claimed_by: userId, dossier_id: id}).eq('stripe_session_id', payment.stripe_session_id));
  return id;
}

// A formation paid from the client space: its dossier, or the file already sent that was waiting for this payment.
async function paid(db, session) {
  const {user_id: userId, dossier_id: waiting} = session.metadata;
  const payment = {stripe_session_id: session.id, amount_paid: session.amount_total};
  if (waiting) {
    must(await db.from('dossiers').update({product_type: 'creation', amount_paid: payment.amount_paid, stripe_session_id: session.id, updated_at: new Date().toISOString()})
      .eq('id', waiting).eq('user_id', userId));
    return;
  }
  const mine = must(await db.from('dossiers').select('id,status,product_type').eq('user_id', userId));
  await open(db, userId, payment, mine.find(d => d.product_type !== 'renewal' && (!d.status || d.status === 'pending')));
}

function view(c) {
  const s = M.creationStatus(c), docs = c.documents.filter(d => !d.superseded && d.status !== 'rejected' && (s.dossier ? d.dossier_id === s.dossier.id : s.payment && !c.companies.some(x => x.id) && !d.dossier_id
    && M.time(d.uploaded_at) >= M.time(s.payment.recorded_at) - M.DAY));
  return {state: s.state, id: s.dossier?.id || null, name: s.dossier?.company_name || s.payment?.company_name || '', activity: s.state === 'open' ? paidActivity(c, s) : '', received: [...new Set(docs.map(d => d.type))],
    waiting: s.waiting && {id: s.waiting.id, name: s.waiting.name}, prices: Object.fromEntries(Object.entries(PLANS).map(([y, p]) => [y, p[1] / 100]))};
}

// The company the client may fill in now, opened on the first document or when the file is sent.
async function start(db, user, c) {
  const s = M.creationStatus(c);
  if (s.state !== 'open') throw fail(409, 'unpaid');
  if (!s.payment) return s.dossier.id;
  const id = await open(db, user.id, s.payment, s.dossier);
  // Documents sent for this order before companies existed.
  if (!c.companies.some(x => x.id)) must(await db.from('documents').update({dossier_id: id}).eq('user_id', user.id).is('dossier_id', null)
    .gte('uploaded_at', new Date(M.time(s.payment.recorded_at) - M.DAY).toISOString()));
  return id;
}

const actions = {
  async start({db, user, c}) { await start(db, user, c); },

  async send_creation({db, user, c}, body) {
    const row = {};
    for (const [key, max] of Object.entries(FIELDS)) {
      const value = typeof body.fields?.[key] === 'string' ? body.fields[key].trim().slice(0, max) : '';
      if (!value) throw fail(400, 'fields');
      row[key] = value;
    }
    const id = await start(db, user, c);
    const sent = must(await db.from('dossiers').update({...row, status: 'docs_submitted', updated_at: new Date().toISOString()}).eq('id', id).eq('user_id', user.id).eq('status', 'payment_confirmed').select('id'));
    if (!sent.length) throw fail(409, 'unpaid');
    const {error} = await db.from('notifications').insert({type: 'dossier_submitted', user_id: user.id, title: 'Dossier submitted',
      message: (c.name || 'A client') + ' submitted their dossier. Company: ' + [row.company_name, row.company_name_2, row.company_name_3].join(' / ')});
    if (error) console.error('Notification not saved', error.message);
    await require('./team-alerts').alert('Dossier envoyé : ' + row.company_name, [(c.name || c.email) + ' a envoyé son dossier.', 'Noms : ' + [row.company_name, row.company_name_2, row.company_name_3].join(' / ')], c.key, 'file-' + id);
  },

  // Stripe page for a new company, or for the file already sent without payment (`company`).
  async pay_creation({user, c, langs}, body) {
    const s = M.creationStatus(c), offer = PLANS[body.years];
    if (!offer) throw fail(400, 'plan');
    if (body.company ? s.waiting?.id !== body.company : s.state === 'open') throw fail(409, 'closed');
    const secret = process.env.STRIPE_SECRET_KEY || '', preview = process.env.VERCEL_ENV === 'preview';
    if (preview && !/^(sk|rk)_test_/.test(secret)) throw fail(503, 'preview');
    const base = preview ? 'https://' + process.env.VERCEL_URL : 'https://www.luminoscorp.com', [plan, amount, name] = offer;
    const referral = await require('./referral').checkoutCode(body.ref);
    const params = {
      mode: 'payment', customer_email: c.key, billing_address_collection: 'required', adaptive_pricing: {enabled: false},
      locale: langs.includes(body.lang) ? body.lang : 'auto',
      line_items: [{quantity: 1, price_data: {currency: 'usd', unit_amount: amount, product_data: {name}}}],
      metadata: {luminos_invoice: 'v1', product_type: 'creation', plan, years: String(body.years), activity: 'Client space', bookkeeping: 'none', registered_office: 'luminos', user_id: user.id,
        ...(body.company && {dossier_id: body.company}), ...(referral && {referral_code: referral})},
      success_url: base + '/dashboard?tab=uploads&session_id={CHECKOUT_SESSION_ID}', cancel_url: base + '/dashboard?tab=uploads'
    };
    // Two clicks on the same day open the same payment page; the next company, once this one is paid, gets a new one.
    const idempotencyKey = 'luminos-creation-' + createHash('sha256').update(JSON.stringify([params, c.payments.length, M.isoDay(Date.now())])).digest('hex');
    const session = await require('stripe')(secret).checkout.sessions.create(params, {idempotencyKey});
    return {url: session.url};
  }
};

module.exports = {actions, view, paid, PLANS};
