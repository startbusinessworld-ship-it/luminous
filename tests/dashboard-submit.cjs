// The client "submit my file" form against a fake database that, like the real one,
// has no unique key on dossiers.user_id and rejects unknown columns.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../dashboard.html'), 'utf8');
const cut = (from, to) => html.slice(html.indexOf(from), html.indexOf(to, html.indexOf(from)));
const code = cut('const STATUS_ORDER', '// ── INIT') + cut('async function submitDossier', '// ── COPY LINK');
const sql = ['SUPABASE-SETUP.sql', 'SUPABASE-ADMIN-CRM.sql', 'SUPABASE-DOSSIER-FORM.sql']
  .map(f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')).join('\n');
const table = sql.match(/create table if not exists public\.dossiers \(([\s\S]*?)\n\);/)[1];
const COLUMNS = new Set([...table.matchAll(/^\s+(\w+) /gm)].map(m => m[1])
  .concat([...sql.matchAll(/alter table public\.dossiers add column if not exists (\w+)/g)].map(m => m[1])));

async function submit(rows) {
  const alerts = [], notifications = [];
  let reloads = 0;
  let nextId = 100;
  const from = name => {
    if (name === 'notifications') return {insert: async row => (notifications.push(row), {error: null})};
    const q = {filters: [], op: 'select'};
    const run = () => {
      const unknown = Object.keys(q.fields || {}).find(k => !COLUMNS.has(k));
      if (unknown) return {data: null, error: {message: `Could not find the '${unknown}' column of 'dossiers' in the schema cache`}};
      if (q.op === 'insert') { const row = {id: nextId++, order_date: '2026-12-22', ...q.fields}; rows.push(row); return {data: row, error: null}; }
      const hit = rows.filter(r => q.filters.every(([k, v]) => r[k] === v)).sort((a, b) => a.order_date < b.order_date ? 1 : -1);
      if (q.op === 'update') hit.forEach(r => Object.assign(r, q.fields));
      if (!q.one) return {data: hit.reverse(), error: null}; // oldest first
      return hit.length > 1 ? {data: null, error: {message: 'multiple rows'}} : {data: hit[0] || null, error: null};
    };
    const api = {
      select: () => api, order: () => api,
      eq: (k, v) => (q.filters.push([k, v]), api), then: (ok, no) => Promise.resolve(run()).then(ok, no),
      insert: f => (q.op = 'insert', q.fields = f, api), update: f => (q.op = 'update', q.fields = f, api),
      single: async () => (q.one = true, run())
    };
    return api;
  };
  const values = {name1: 'A Ltd', name2: 'B Ltd', name3: 'C Ltd', activity: 'Lab equipment'};
  const els = {};
  const context = vm.createContext({
    SB: {from}, currentUser: {id: 'u1'}, profile: {full_name: 'Test'}, dossier: null, T: {en: {}}, getLang: () => 'en',
    companiesView: {load() { reloads++; }}, alert: m => alerts.push(m),
    document: {getElementById: id => els[id] ||= {value: values[id], style: {}}, querySelector: () => ({style: {}})}
  });
  await vm.runInContext(code + '\nsubmitDossier()', context);
  assert.deepEqual(alerts, []);
  assert.equal(els['file-form'].hidden, true);
  assert.equal(els['file-sent'].hidden, false);
  assert.equal(reloads, 1);
  assert.equal(notifications.length, 1);
  assert.equal(context.dossier, null); // the form is free for another company
  return {rows};
}

(async () => {
  // Paid client: the dossier created by the payment is completed, not duplicated.
  let r = await submit([{id: 1, user_id: 'u1', status: 'payment_confirmed', order_date: '2026-12-21', amount_paid: 1490}]);
  assert.equal(r.rows.length, 1);
  assert.equal(r.rows[0].business_activity, 'Lab equipment');
  assert.equal(r.rows[0].status, 'docs_submitted');
  assert.equal(r.rows[0].amount_paid, 1490);
  // Client without a dossier yet.
  r = await submit([]);
  assert.equal(r.rows.length, 1);
  assert.equal(r.rows[0].user_id, 'u1');
  // Client with a finished company: only the new one changes.
  r = await submit([{id: 1, user_id: 'u1', status: 'completed', order_date: '2025-01-01'}, {id: 2, user_id: 'u1', status: 'payment_confirmed', order_date: '2026-12-21'}]);
  assert.deepEqual(r.rows.map(x => x.status), ['completed', 'docs_submitted']);
  // Client whose companies are all submitted: a new company, the others are not touched.
  r = await submit([{id: 1, user_id: 'u1', status: 'completed', company_name: 'Old Ltd', order_date: '2025-01-01'}, {id: 2, user_id: 'u1', status: 'docs_submitted', company_name: 'Second Ltd', order_date: '2026-06-01'}]);
  assert.deepEqual(r.rows.map(x => x.company_name), ['Old Ltd', 'Second Ltd', 'A Ltd']);
  // A paid company comes before one started without payment; a renewal order is never a creation.
  r = await submit([{id: 1, user_id: 'u1', status: 'pending', order_date: '2026-01-01'}, {id: 2, user_id: 'u1', status: 'payment_confirmed', order_date: '2026-06-01'}]);
  assert.deepEqual(r.rows.map(x => x.status), ['pending', 'docs_submitted']);
  r = await submit([{id: 1, user_id: 'u1', status: 'payment_confirmed', product_type: 'renewal', order_date: '2026-01-01'}]);
  assert.deepEqual(r.rows.map(x => x.status), ['payment_confirmed', 'docs_submitted']);
  console.log('dashboard-submit: ok');
})().catch(err => { console.error(err); process.exit(1); });
