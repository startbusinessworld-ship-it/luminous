// "My details" in the client space: the client fills in their own contact details and what is missing on their companies.
// Called by lib/companies.js for the verified user only. The team sees every change in the client's history.
const M = require('../admin-model.js');
const fail = (status, message) => Object.assign(new Error(message), {status});
const must = ({data, error}) => { if (error) throw error; return data; };
const text = (value, max) => typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').slice(0, max) : '';
const code = value => /^[A-Z]{2}$/.test(String(value || '').toUpperCase()) ? String(value).toUpperCase() : '';
const REGISTERED = ['certificate_issued', 'bank_opened', 'completed'], BEFORE_FILING = ['payment_confirmed', 'docs_submitted'];
const GENERIC = ['Website', 'Payment link', 'Client space', 'Annual renewal'];

// What we already know: the account, else the country of the payment.
function profileView(c) {
  const p = c.profile || {}, full = p.full_name && p.full_name !== c.email.split('@')[0] ? p.full_name.trim().split(/\s+/) : [];
  return {first_name: p.first_name || full[0] || '', last_name: p.last_name || full.slice(1).join(' '), whatsapp: p.whatsapp || c.phone || '', country: code(p.country) || code(c.country), email: c.email};
}

// Values of one company, and the ones the client may write: anything missing, and the wording until we file it.
function companyInfo(x) {
  const date = x.dossier?.incorporation_date || (!x.id || x.client.companies.length === 1 ? x.client.crm?.incorporation_date : null) || '';
  const name = x.name, activity = x.dossier?.business_activity || '', early = !!x.id && BEFORE_FILING.includes(x.stage), can = [];
  if (!['lead', 'lost'].includes(x.stage) && x.service !== 'china_visa') {
    if (!name || early) can.push('company_name');
    if (x.id && (!activity || early)) can.push('business_activity');
    if (!date && REGISTERED.includes(x.stage)) can.push('incorporation_date');
  }
  return {name, activity, incorporated: date ? String(date).slice(0, 10) : '', can};
}

// The activity typed before paying on the site, to start the company form with it.
function paidActivity(c, status) {
  const d = status.dossier, p = status.payment || c.payments.find(y => d && (y.dossier_id === d.id || (d.stripe_session_id && y.stripe_session_id === d.stripe_session_id)));
  return d?.business_activity || (p?.activity && !GENERIC.includes(p.activity) ? p.activity : '');
}

const log = async (db, c, body) => { const {error} = await db.from('crm_notes').insert({email: c.key, kind: 'note', author: 'Client', body}); if (error) console.error('Note not saved', error.message); };

const actions = {
  async save_info({db, user, c}, {fields = {}}) {
    const row = {first_name: text(fields.first_name, 80), last_name: text(fields.last_name, 80), whatsapp: text(fields.whatsapp, 40), country: code(fields.country)};
    if (!row.first_name || !row.last_name || !row.country || !/^\+?[\d\s().-]{8,40}$/.test(row.whatsapp)) throw fail(400, 'fields');
    row.full_name = row.first_name + ' ' + row.last_name;
    if (!must(await db.from('profiles').update(row).eq('id', user.id).select('id')).length) throw fail(409, 'profile');
    await log(db, c, `Coordonnées mises à jour par le client : ${row.full_name}, ${row.whatsapp}, ${row.country}`);
  },

  async save_company_info({db, user, c}, body) {
    const x = c.companies.find(y => y.id === (body.company || null));
    if (!x) throw fail(400, 'company');
    const {can} = companyInfo(x), sent = body.fields || {}, row = {};
    for (const [key, max] of [['company_name', 200], ['business_activity', 2000]]) if (can.includes(key) && text(sent[key], max)) row[key] = text(sent[key], max);
    if (can.includes('incorporation_date') && sent.incorporation_date) {
      const day = sent.incorporation_date, at = /^\d{4}-\d{2}-\d{2}$/.test(day) ? M.time(day) : null, paid = x.formation && M.time(x.formation.recorded_at);
      // The renewal date follows this one: it must make sense next to the order.
      if (!at || M.isoDay(at) !== day || at > Date.now() || at < Date.UTC(1980, 0, 1) || (paid && Math.abs(at - paid) > 183 * M.DAY)) throw fail(400, 'date');
      row.incorporation_date = day;
    }
    if (!Object.keys(row).length) throw fail(400, 'fields');
    if (x.id) must(await db.from('dossiers').update(row).eq('id', x.id).eq('user_id', user.id));
    else {
      // Order made before the client space: kept on the client's record. Its dates stay as they were (review requests use them).
      const crm = {...(row.company_name && {company: row.company_name}), ...(row.incorporation_date && {incorporation_date: row.incorporation_date})};
      must(await (c.crm ? db.from('crm_clients').update(crm).eq('email', c.key)
        : db.from('crm_clients').insert({email: c.key, service: x.service, updated_at: new Date(c.stageChangedAt || Date.now()).toISOString(), ...crm})));
    }
    await log(db, c, 'Société complétée par le client' + (x.name ? ' (' + x.name + ')' : '') + ' : ' + Object.values(row).join(', '));
  }
};
module.exports = {actions, profileView, companyInfo, paidActivity};
