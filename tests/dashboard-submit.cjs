// The client "submit my file" form against a fake database that, like the real one,
// has no unique key on dossiers.user_id and rejects unknown columns.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../dashboard.html'), 'utf8');
const cut = (from, to) => html.slice(html.indexOf(from), html.indexOf(to, html.indexOf(from)));
const code = cut('function latestDossier', '// ── INIT') + cut('async function submitDossier', '// ── OFFICIAL DOCS');
const sql = ['SUPABASE-SETUP.sql', 'SUPABASE-ADMIN-CRM.sql', 'SUPABASE-DOSSIER-FORM.sql']
  .map(f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')).join('\n');
const table = sql.match(/create table if not exists public\.dossiers \(([\s\S]*?)\n\);/)[1];
const COLUMNS = new Set([...table.matchAll(/^\s+(\w+) /gm)].map(m => m[1])
  .concat([...sql.matchAll(/alter table public\.dossiers add column if not exists (\w+)/g)].map(m => m[1])));

async function submit(rows) {
  const alerts = [], notifications = [];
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
      const list = q.limit ? hit.slice(0, q.limit) : hit;
      return list.length > 1 ? {data: null, error: {message: 'multiple rows'}} : {data: list[0] || null, error: null};
    };
    const api = {
      select: () => api, order: () => api,
      eq: (k, v) => (q.filters.push([k, v]), api), limit: n => (q.limit = n, api),
      insert: f => (q.op = 'insert', q.fields = f, api), update: f => (q.op = 'update', q.fields = f, api),
      single: async () => run(), maybeSingle: async () => run()
    };
    return api;
  };
  const values = {name1: 'A Ltd', name2: 'B Ltd', name3: 'C Ltd', activity: 'Lab equipment'};
  const els = {};
  const context = vm.createContext({
    SB: {from}, currentUser: {id: 'u1'}, profile: {full_name: 'Test'}, dossier: null, T: {en: {}}, getLang: () => 'en',
    renderProcess() {}, alert: m => alerts.push(m),
    document: {getElementById: id => els[id] ||= {value: values[id], style: {}}, querySelector: () => ({style: {}})}
  });
  await vm.runInContext(code + '\nsubmitDossier()', context);
  assert.deepEqual(alerts, []);
  assert.equal(els['submit-msg'].style.display, 'block');
  assert.equal(notifications.length, 1);
  return {rows, dossier: context.dossier};
}

(async () => {
  // Paid client: the dossier created by the payment is completed, not duplicated.
  let r = await submit([{id: 1, user_id: 'u1', status: 'payment_confirmed', order_date: '2026-12-21', amount_paid: 1490}]);
  assert.equal(r.rows.length, 1);
  assert.equal(r.rows[0].business_activity, 'Lab equipment');
  assert.equal(r.rows[0].status, 'docs_submitted');
  assert.equal(r.dossier.amount_paid, 1490);
  // Client without a dossier yet.
  r = await submit([]);
  assert.equal(r.rows.length, 1);
  assert.equal(r.rows[0].user_id, 'u1');
  // Client with two dossiers: only the latest changes.
  r = await submit([{id: 1, user_id: 'u1', status: 'completed', order_date: '2025-01-01'}, {id: 2, user_id: 'u1', status: 'payment_confirmed', order_date: '2026-12-21'}]);
  assert.deepEqual(r.rows.map(x => x.status), ['completed', 'docs_submitted']);
  console.log('dashboard-submit: ok');
})().catch(err => { console.error(err); process.exit(1); });
