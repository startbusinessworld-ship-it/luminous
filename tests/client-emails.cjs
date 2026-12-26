// Client emails, automatic progress, sales, team alerts, accounting months. In-memory database, no network. node tests/client-emails.cjs
const assert = require('node:assert'), Module = require('node:module'), {randomUUID} = require('node:crypto');
const DAY = 864e5, now = Date.now(), ago = d => new Date(now - d * DAY).toISOString();
const DB = {}, sent = [];
// The few Supabase calls the code uses.
const query = table => {
  const rows = DB[table] ||= [], tests = []; let op = 'select', values, conflict, ignore, one = false, range;
  const q = {
    select: () => q, order: () => q, limit: () => q, not: () => q, neq: () => q, or: () => q,
    range: (a, b) => (range = [a, b], q), eq: (k, v) => (tests.push(r => r[k] === v), q), in: (k, v) => (tests.push(r => v.includes(r[k])), q), is: (k, v) => (tests.push(r => (r[k] ?? null) === v), q), gte: (k, v) => (tests.push(r => r[k] >= v), q),
    insert: v => (op = 'insert', values = [].concat(v), q), update: v => (op = 'update', values = v, q), delete: () => (op = 'delete', q),
    upsert: (v, o = {}) => (op = 'upsert', values = [].concat(v), conflict = (o.onConflict || 'id').split(','), ignore = o.ignoreDuplicates, q),
    single: () => (one = true, q), maybeSingle: () => (one = true, q),
    then: (ok, no) => Promise.resolve().then(() => {
      let out = [];
      const add = v => { const r = {id: randomUUID(), created_at: new Date().toISOString(), ...v}; rows.push(r); out.push(r); };
      if (op === 'insert') values.forEach(add);
      else if (op === 'upsert') for (const v of values) { const old = rows.find(r => conflict.every(k => r[k] === v[k])); if (!old) add(v); else if (!ignore) { Object.assign(old, v); out.push(old); } }
      else { const hit = rows.filter(r => tests.every(t => t(r))); if (op === 'update') hit.forEach(r => Object.assign(r, values)); if (op === 'delete') DB[table] = rows.filter(r => !hit.includes(r)); out = range ? hit.slice(range[0], range[1] + 1) : hit; }
      return {data: one ? out[0] || null : out.map(r => ({...r})), error: null};
    }).then(ok, no)
  };
  return q;
};
const real = Module._load;
Module._load = function (name, ...rest) {
  if (name === '@supabase/supabase-js') return {createClient: () => ({from: query})};
  if (/site-payments$/.test(name)) return async () => ({payments: DB.project_payments, past: {audit: {refundsRead: DB.refundsRead}}});
  return real.call(this, name, ...rest);
};
process.env.RESEND_API_KEY = 'test';
global.fetch = async (url, o) => { assert.match(url, /api\.resend\.com/); sent.push({...JSON.parse(o.body), key: o.headers['Idempotency-Key']}); return {ok: DB.status !== 422, status: DB.status || 200}; };

const M = require('../admin-model.js'), A = require('../accounting-model.js'), C = require('../lib/client-emails.js'), T = require('../lib/team-alerts.js'), E = require('../client-email-texts.js'), {actions} = require('../lib/admin-crm.js');
const U = randomUUID(), D = randomUUID(), docs = ['passport', 'selfie', 'address_proof'].map(type => ({id: randomUUID(), user_id: U, dossier_id: D, type, name: type, status: 'received', uploaded_at: ago(1)}));
const reset = (status = 'docs_submitted') => {
  for (const k in DB) delete DB[k]; sent.length = 0;
  Object.assign(DB, {refundsRead: true, admin_settings: [{key: 'client_emails_since', value: ago(5)}], client_emails: [], crm_notes: [], crm_tasks: [], crm_clients: [], official_documents: [], enquiries: [],
    profiles: [{id: U, email: 'Client@Example.com', full_name: 'Ana', country: 'FR', type: 'client', created_at: ago(4)}],
    dossiers: [{id: D, user_id: U, company_name: 'Alpha Limited', company_name_2: 'B', business_activity: 'x', service: 'hong_kong', status, amount_paid: 149000, order_date: ago(3), updated_at: ago(1), stripe_session_id: 'cs_live_a'}],
    documents: docs.map(d => ({...d})), project_payments: [{stripe_session_id: 'cs_live_a', email: 'client@example.com', plan: 'formation-1', amount_paid: 149000, recorded_at: ago(3), live_mode: true, dossier_id: D}]});
};
const waiting = () => DB.client_emails.filter(r => !r.sent_at).map(r => r.kind + ':' + (r.kind === 'stage' ? r.ref.split(':')[1] : 'doc'));
const later = () => C.run(Date.now() + 11 * 60e3);

(async () => {
  // Off: nothing is queued, nothing leaves, the team's work goes on.
  reset(); DB.admin_settings = [];
  assert.equal((await actions.set_stage({email: 'client@example.com', dossier_id: D, stage: 'filing', author: 'L'})).email, false);
  assert.equal(DB.dossiers[0].status, 'filing'); assert.deepEqual(DB.client_emails, []); assert.equal((await later()).skipped, 'off'); assert.equal(sent.length, 0);

  // A stage waits ten minutes, the last one wins, and it never goes twice.
  reset();
  await actions.set_stage({email: 'client@example.com', dossier_id: D, stage: 'filing', author: 'L'});
  await actions.set_stage({email: 'client@example.com', dossier_id: D, stage: 'certificate_issued', author: 'L'});
  assert.deepEqual(waiting(), ['stage:certificate_issued']);
  await C.run(); assert.equal(sent.length, 0, 'too early');
  await later(); await later();
  assert.equal(sent.length, 1); assert.equal(sent[0].to, 'client@example.com'); assert.match(sent[0].subject, /Félicitations.*Alpha Limited/); assert.match(sent[0].html, /Bonjour Ana/);
  assert(DB.crm_notes.some(n => n.author === 'Relance auto' && /étape/.test(n.body)));
  await actions.set_stage({email: 'client@example.com', dossier_id: D, stage: 'filing', author: 'L'}); await actions.set_stage({email: 'client@example.com', dossier_id: D, stage: 'certificate_issued', author: 'L'});
  await later(); assert.equal(sent.length, 1, 'same stage never announced twice');

  // Refused with a reason, sent once; approving before it leaves cancels it.
  reset();
  await assert.rejects(actions.doc_status({id: docs[0].id, status: 'rejected'}), /raison/);
  await actions.doc_status({id: docs[0].id, status: 'rejected', reason: 'blurry', note: 'Plus <b>net</b>', author: 'L'});
  await actions.doc_status({id: docs[1].id, status: 'rejected', reason: 'cropped', author: 'L'});
  await actions.doc_status({id: docs[1].id, status: 'verified', author: 'L'});
  assert.deepEqual(waiting(), ['reject:doc']); await later();
  assert.equal(sent.length, 1); assert.match(sent[0].text, /Passeport.*floue/); assert(!sent[0].html.includes('<b>net</b>'), 'escaped'); assert.equal(DB.documents[0].reject_reason, 'blurry');

  // The three documents approved: the file moves on once, with a task and one email. Not before.
  reset();
  await actions.doc_status({ids: docs.slice(0, 2).map(d => d.id), status: 'verified', author: 'L'}); assert.equal(DB.dossiers[0].status, 'docs_submitted');
  const res = await actions.doc_status({id: docs[2].id, status: 'verified', author: 'L'});
  assert.equal(res.moved, 1); assert.equal(DB.dossiers[0].status, 'docs_verified'); assert.equal(DB.crm_tasks.length, 1); assert.equal(DB.crm_tasks[0].assigned_to, 'L');
  await actions.doc_status({id: docs[2].id, status: 'verified', author: 'L'}); assert.equal(DB.crm_tasks.length, 1);
  assert.deepEqual(waiting(), ['stage:docs_verified']);
  // Not paid: no progress.
  reset(); DB.dossiers[0].amount_paid = 0; assert.equal((await actions.doc_status({ids: docs.map(d => d.id), status: 'verified'})).moved, 0);

  // Refunded, archived: nothing leaves.
  for (const change of [() => { DB.project_payments[0].refunded = true; }, () => { DB.crm_clients = [{email: 'client@example.com', archived: true, stage: 'filing'}]; }]) {
    reset(); await actions.set_stage({email: 'client@example.com', dossier_id: D, stage: 'filing'}); change(); await later(); assert.equal(sent.length, 0); assert.equal(DB.client_emails.length, 0);
  }
  // Refused address: said to the team, not tried every hour.
  reset(); await actions.set_stage({email: 'client@example.com', dossier_id: D, stage: 'filing'}); DB.status = 422; await later(); await later(); assert.equal(sent.length, 1); assert(DB.crm_notes.some(n => /non remis/.test(n.body)));

  // Reminders after payment: one per step, with what is missing; none for payments made before the switch or once stopped.
  reset('payment_confirmed'); DB.documents = [{...docs[0]}]; await C.run(); await C.run();
  assert.equal(sent.length, 1); assert.match(sent[0].subject, /Nous attendons/); assert.match(sent[0].text, /Selfie/); assert.doesNotMatch(sent[0].text, /- Passeport/);
  reset('payment_confirmed'); DB.documents = []; DB.admin_settings[0].value = ago(1); await C.run(); assert.equal(sent.length, 0);
  reset('payment_confirmed'); DB.documents = []; DB.lead_followups = [{email: 'client@example.com', stopped_at: ago(1), stop_reason: 'team'}]; await C.run(); assert.equal(sent.length, 0);
  reset('payment_confirmed'); DB.documents = []; DB.refundsRead = false; await C.run(); assert.equal(sent.length, 0);
  reset(); DB.profiles = []; DB.dossiers = []; DB.documents = []; await C.run(); assert.equal(sent.length, 1, 'paid without account'); assert.match(sent[0].text, /client@example\.com/);

  // Turning emails off empties the queue. A sent email cannot be cancelled.
  reset(); await actions.set_stage({email: 'client@example.com', dossier_id: D, stage: 'filing'}); await actions.client_email_settings({enabled: false}); assert.equal(DB.client_emails.length, 0);
  await assert.rejects(actions.cancel_email({id: randomUUID()}), /déjà parti/);

  // Sales.
  reset(); await actions.set_sales({email: 'p@example.com', stage: 'quote'}); assert.equal(DB.crm_clients[0].sales_stage, 'quote');
  await assert.rejects(actions.set_sales({email: 'p@example.com', lost: true, reason: 'nope'})); await actions.set_sales({email: 'p@example.com', lost: true, reason: 'price', label: 'Trop cher'}); assert.equal(DB.crm_clients[0].stage, 'lost');
  await actions.save_client({email: 'p@example.com', fields: {deal_amount: '2490'}}); assert.equal(DB.crm_clients[0].deal_amount, 2490); await assert.rejects(actions.save_client({email: 'p@example.com', fields: {deal_amount: 'x'}}));
  const lead = {key: 'a', notes: [{kind: 'email', author: 'Relance auto'}], service: 'hong_kong', enquiries: [], crm: null};
  assert.equal(M.salesStage(lead), 'new', 'automatic emails do not count as a contact'); lead.notes.push({kind: 'call', author: 'Lina'}); assert.equal(M.salesStage(lead), 'contacted');
  assert.deepEqual(M.dealValue(lead), {amount: 1490, estimated: true}); assert.equal(M.dealValue({service: 'china'}).amount, 0);

  // Emails written by hand.
  await actions.send_email({email: 'p@example.com', lang: 'es', subject: 'Hola', body: 'Uno\n\nDos <i>', author: 'L'}); assert.equal(sent.at(-1).subject, 'Hola'); assert(sent.at(-1).html.includes('Dos &lt;i&gt;'));

  // Accounting months.
  const s = (x, m, since = '2026-09-01') => A.monthStatus(x, m, since, Date.UTC(2026, 11, 6));
  assert.equal(s(undefined, '2026-11-01'), 'missing'); assert.equal(s(undefined, '2026-08-01'), 'none'); assert.equal(s({lines: 3}, '2026-11-01'), 'ready'); assert.equal(s({lines: 3, unsure: 1}, '2026-11-01'), 'check'); assert.equal(s({lines: 3}, '2026-12-01'), 'current');
  assert.equal(s({lines: 3, last: '2026-12-01T00:00:00Z', closed_at: '2026-12-02T00:00:00Z'}, '2026-11-01'), 'closed'); assert.equal(s({lines: 3, last: '2026-12-03T00:00:00Z', closed_at: '2026-12-02T00:00:00Z'}, '2026-11-01'), 'ready', 'a new movement reopens it');
  const client = {key: 'c@x.com', name: 'C', profile: {id: 'u'}, enquiries: [], country: 'FR', stage: 'completed'}, acc = {user_id: 'u', subscribed: true, months: {}, since: '2026-09-01'};
  const plan = (day, sentKeys = [], a = acc) => C.planStatements([client], [a], new Set(sentKeys), {since: '2026-12-01T00:00:00Z', now: Date.UTC(2026, 11, day)});
  assert.equal(plan(4).length, 0); assert.equal(plan(5)[0].ref, 'u:2026-11-01:s5'); assert.equal(plan(6, ['accounting|u:2026-11-01:s5']).length, 0); assert.equal(plan(12, ['accounting|u:2026-11-01:s5'])[0].ref, 'u:2026-11-01:s12'); assert.equal(plan(25).length, 0);
  assert.equal(plan(6, [], {...acc, months: {'2026-11-01': {lines: 2}}}).length, 0); assert.equal(plan(6, [], {...acc, subscribed: false}).length, 0);

  // Every text in every language, elision included.
  for (const lang of ['en', 'fr', 'es', 'zh']) for (const m of [...E.STAGES.map(stage => E.stageEmail({lang, name: '', company: '', stage, docs: ['certificate']})), ...E.REASONS.map(reason => E.rejectEmail({lang, docs: [{type: 'renewal_passport', reason}]})), ...['d1', 'd3', 'd7'].flatMap(step => [null, ['form', 'selfie']].map(missing => E.paidEmail({lang, step, missing, address: 'a@b.c'}))), E.officialEmail({lang, docs: ['articles']}), E.accountingEmail({lang, month: '2026-10-01'})])
    assert(m.subject && !/undefined|null|\[object/.test(m.subject + m.text + m.html), lang + ' ' + m.subject);
  assert.match(E.accountingEmail({lang: 'fr', month: '2026-10-01'}).subject, /d’octobre 2026/); assert.match(E.accountingEmail({lang: 'fr', month: '2026-11-01'}).subject, /de novembre 2026/);

  // Team alerts: off without address; the morning summary only holds urgent actions.
  reset(); await T.alert('x', ['y']); assert.equal(sent.length, 0); DB.admin_settings.push({key: 'team_email', value: 'team@example.com'}); await T.alert('Paiement', ['<b>1</b>', ''], 'A@b.c'); assert.equal(sent[0].to, 'team@example.com'); assert(sent[0].html.includes('&lt;b&gt;') && sent[0].text.includes('#/client/a%40b.c'));
  assert.equal(T.digest([{priority: 2, title: 'a'}]), null); assert.match(T.digest([{priority: 1, title: 'a'}, {priority: 1, title: 'b', client: {name: 'Z'}}]).subject, /2 actions urgentes/);
  console.log('PASS: client emails (off by default, once, undo, refusal, progress, reminders, statements, 4 languages), sales, team alerts.');
})().catch(e => { console.error(e); process.exit(1); });
