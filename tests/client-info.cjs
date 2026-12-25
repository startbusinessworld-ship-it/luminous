// "My details": what the client may fill in, for their own account and companies only.
const assert = require('node:assert/strict');
const Module = require('node:module');
const DAY = 86400000, now = Date.now(), iso = t => new Date(t).toISOString();
const U = '11111111-1111-4111-8111-111111111111', OTHER = '22222222-2222-4222-8222-222222222222';
const D = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', E = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
let login = {id: U, email: 'a@x.io', email_confirmed_at: 'x'}, tables, sessions, paidSession, n = 0;

const query = table => {
  const q = {filters: []}, rows = () => (tables[table] ||= []).filter(r => q.filters.every(f => f(r)));
  const run = () => {
    if (q.insert) {
      if (q.insert.id && tables[table]?.some(r => r.id === q.insert.id)) return {data: null, error: {code: '23505', message: 'duplicate'}};
      const row = {id: 'new' + ++n, ...q.insert}; (tables[table] ||= []).push(row); return {data: q.one ? row : [row], error: null};
    }
    if (q.upsert) { const list = tables[table] ||= []; if (list.some(r => r.stripe_session_id === q.upsert.stripe_session_id)) return {data: [], error: null}; list.push({recorded_at: iso(now), ...q.upsert}); return {data: [q.upsert], error: null}; }
    const hit = rows();
    if (q.update) hit.forEach(r => Object.assign(r, q.update));
    return {data: q.one ? hit[0] || null : hit, error: null};
  };
  const filter = f => (q.filters.push(f), api);
  const api = {select: () => api, order: () => api, like: (k, v) => filter(r => String(r[k]).startsWith(v.slice(0, -1))), ilike: (k, v) => filter(r => String(r[k]).toLowerCase() === v), eq: (k, v) => filter(r => (r[k] ?? null) === v), is: (k, v) => filter(r => (r[k] ?? null) === v), gte: (k, v) => filter(r => r[k] >= v),
    insert: v => (q.insert = v, api), update: v => (q.update = v, api), upsert: v => (q.upsert = v, api), maybeSingle: () => (q.one = true, api), single: () => (q.one = true, api),
    then: (ok, no) => Promise.resolve(run()).then(ok, no)};
  return api;
};
const real = Module._load;
Module._load = function (name, ...rest) {
  if (name === '@supabase/supabase-js') return {createClient: () => ({from: query, rpc: async (name, a) => ({data: name === 'luminos_needs_password' || (tables.project_payments || []).some(p => p.claimed_by === a.customer_id)}), auth: {getUser: async () => ({data: {user: login}})}})};
  if (name === 'stripe') return () => ({checkout: {sessions: {create: async (params, options) => (sessions.push({params, options}), {url: 'https://checkout.stripe.com/x'}), retrieve: async id => { if (!paidSession || (paidSession.id !== id)) throw Object.assign(Error('none'), {code: 'resource_missing'}); return paidSession; }}}});
  if (/site-payments$/.test(name)) return async (db, client) => ({payments: (tables.project_payments || []).concat(tables.links || []).filter(p => !p.claimed_by || p.claimed_by === login.id).filter(p => p.email === (client?.email || login.email) || p.claimed_by === login.id).map(p => ({...p}))});
  if (/\.\/access-email$/.test(name)) return async () => {};
  if (/\.\/referral$/.test(name)) return {checkoutCode: async code => code || null, recordPaidReferral: async () => {}};
  return real.call(this, name, ...rest);
};
process.env.STRIPE_SECRET_KEY = 'sk_live_x';
const {clientApi} = require('../lib/companies.js');
async function call(body) {
  const res = {code: 200, setHeader() {}, status(c) { this.code = c; return this; }, end() { return this; }, json(v) { this.body = v; return this; }};
  await clientApi({method: body ? 'POST' : 'GET', headers: {authorization: 'Bearer t'}, body}, res);
  return res;
}
const reset = data => { tables = {profiles: [{id: U, email: 'a@x.io', full_name: 'Ana'}], ...data}; sessions = []; };
const pay = (id, more) => ({stripe_session_id: id, email: 'a@x.io', plan: 'formation-1', amount_paid: 149000, recorded_at: iso(now - 5 * DAY), ...more});
const day = t => iso(t).slice(0, 10);
const company = (r, id) => r.body.companies.find(c => c.id === id);

(async () => {
  // Contact details: known values first, then what the client saves.
  reset({profiles: [{id: U, email: 'a@x.io', full_name: 'Ana Maria Lopez'}, {id: OTHER, email: 'b@x.io', first_name: 'Bob'}]});
  let r = await call();
  assert.deepEqual(r.body.profile, {first_name: 'Ana', last_name: 'Maria Lopez', whatsapp: '', country: '', email: 'a@x.io'});
  const you = {first_name: ' Ana ', last_name: 'Lopez', whatsapp: '+34 600 000 000', country: 'es'};
  for (const bad of [{first_name: ' '}, {last_name: ''}, {whatsapp: '12'}, {whatsapp: 'call me now'}, {country: 'Spain'}, {country: ''}, {first_name: {}}]) {
    r = await call({do: 'save_info', fields: {...you, ...bad}});
    assert.deepEqual([r.code, r.body.error], [400, 'fields'], JSON.stringify(bad));
  }
  assert.equal(tables.profiles[0].country, undefined);
  r = await call({do: 'save_info', fields: {...you, email: 'z@x.io', id: OTHER, role: 'admin'}});
  assert.deepEqual([r.code, r.body.profile], [200, {first_name: 'Ana', last_name: 'Lopez', whatsapp: '+34 600 000 000', country: 'ES', email: 'a@x.io'}]);
  assert.deepEqual([tables.profiles[0].full_name, tables.profiles[0].role, tables.profiles[1]], ['Ana Lopez', undefined, {id: OTHER, email: 'b@x.io', first_name: 'Bob'}]);
  assert.deepEqual([tables.crm_notes.length, tables.crm_notes[0].author], [1, 'Client']);

  // A company sent and not filed yet: wording open. No incorporation date before it is registered.
  const file = more => ({id: D, user_id: U, status: 'docs_submitted', company_name: 'A Ltd', business_activity: 'Trade', amount_paid: 149000, stripe_session_id: 'cs_live_a', order_date: iso(now - 5 * DAY), ...more});
  const save = (fields, id = D) => call({do: 'save_company_info', company: id, fields});
  reset({dossiers: [file()], project_payments: [pay('cs_live_a', {claimed_by: U, dossier_id: D})]});
  assert.deepEqual(company(await call(), D).info, {name: 'A Ltd', activity: 'Trade', incorporated: '', can: ['company_name', 'business_activity']});
  r = await save({company_name: 'New Ltd', incorporation_date: day(now), status: 'completed'});
  assert.deepEqual([r.code, tables.dossiers[0].company_name, tables.dossiers[0].incorporation_date, tables.dossiers[0].status], [200, 'New Ltd', undefined, 'docs_submitted']);
  assert.equal((await save({incorporation_date: day(now)})).code, 400);

  // Registered: the name is fixed, a missing date can be given once and must fit the order.
  reset({dossiers: [file({status: 'completed', business_activity: null})], project_payments: [pay('cs_live_a', {claimed_by: U, dossier_id: D})]});
  assert.deepEqual(company(await call(), D).info.can, ['business_activity', 'incorporation_date']);
  for (const bad of [day(now + 3 * DAY), day(now - 400 * DAY), '2026-02-31', 'yesterday', 5]) {
    r = await save({incorporation_date: bad});
    assert.deepEqual([r.code, r.body.error, tables.dossiers[0].incorporation_date], [400, 'date', undefined], String(bad));
  }
  assert.equal((await save({incorporation_date: day(now - 2 * DAY), company_name: 'Other'})).code, 200);
  assert.deepEqual([tables.dossiers[0].incorporation_date, tables.dossiers[0].company_name], [day(now - 2 * DAY), 'A Ltd']);
  assert.equal((await save({incorporation_date: day(now - DAY)})).code, 400);
  assert.equal(tables.dossiers[0].incorporation_date, day(now - 2 * DAY));

  // Someone else's company cannot be reached.
  reset({dossiers: [file(), file({id: E, user_id: OTHER, company_name: 'Theirs'})], project_payments: [pay('cs_live_a', {claimed_by: U, dossier_id: D})]});
  r = await save({company_name: 'Mine'}, E);
  assert.deepEqual([r.code, tables.dossiers[1].company_name], [400, 'Theirs']);

  // The activity typed on the site before paying starts the company form.
  reset({project_payments: [pay('cs_live_a', {activity: 'Online shop'})]});
  assert.deepEqual([(await call()).body.creation.state, (await call()).body.creation.activity], ['open', 'Online shop']);
  reset({project_payments: [pay('cs_live_a', {activity: 'Client space'})]});
  assert.equal((await call()).body.creation.activity, '');

  // Every text exists in the four languages.
  const {T} = require('../client-info.js');
  for (const lang of ['fr', 'es', 'zh']) assert.deepEqual(Object.keys(T[lang]), Object.keys(T.en));
  console.log('PASS: client details (own account and companies only, dates checked, activity kept, 4 languages)');
})().catch(error => { console.error(error); process.exit(1); });
