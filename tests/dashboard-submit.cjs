// The "New company" form of the client space: shown only when the server says a creation is open, and sent through the
// server only (the page never writes in `dossiers`). The rules themselves are in tests/creation.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../dashboard.html'), 'utf8');
const cut = (from, to) => html.slice(html.indexOf(from), html.indexOf(to, html.indexOf(from)));
assert.ok(!/from\('dossiers'\)/.test(html), 'the page must not write in dossiers');
const code = cut('// One paid creation = one company', '// ── INIT') + cut('// ── NEW COMPANY FORM', '// ── MY COMPANIES') + cut('async function handleUpload', '// ── COPY LINK');

function page(answers) {
  const els = {}, calls = [], alerts = [], uploads = [];
  let refused = 0, reloads = 0;
  const context = vm.createContext({
    currentUser: {id: 'u1'}, T: {en: {'dash.submit.success': 'sent', 'dash.upload.fail': 'failed'}}, getLang: () => 'en', uploadType: 'passport', uploadName: 'Passport', alert: m => alerts.push(m),
    companiesView: {load() { reloads++; }, refused() { refused++; }}, window: {scrollTo() {}}, sendDocument: async (type, name, file, id) => uploads.push([type, id]),
    companiesApi: async body => { calls.push(body); const a = answers.shift(); if (a instanceof Error) throw a; return {creation: a}; },
    document: {getElementById: id => els[id] ||= {value: '', style: {}, classList: {toggle() {}}}}
  });
  vm.runInContext(code + '\nthis.set = setCreation; this.submit = submitDossier; this.upload = handleUpload;', context);
  const shown = () => ['file-form', 'new-company', 'file-sent'].filter(id => els[id].hidden === false).join();
  return {context, els, calls, alerts, uploads, shown, counts: () => [refused, reloads]};
}
const fill = els => { Object.entries({name1: 'A Ltd', name2: 'B Ltd', name3: 'C Ltd', activity: 'Trade'}).forEach(([id, v]) => { (els[id] ||= {style: {}}).value = v; }); };
const open = {state: 'open', id: 'd1', name: '', received: []}, locked = {state: 'locked', id: null, name: '', received: []};

(async () => {
  let p = page([]);
  p.context.set({...locked});
  assert.equal(p.shown(), 'new-company'); // pay first
  p.context.set({...open, name: 'Paid Ltd'});
  assert.equal(p.shown(), 'file-form');
  assert.equal(p.els.name1.value, 'Paid Ltd');

  // Sent: confirmation, then the next company has to be paid.
  p = page([{...locked}]);
  p.context.set({...open});
  await p.context.submit();
  assert.equal(p.calls.length, 0); // empty fields stay on the page
  fill(p.els);
  await p.context.submit();
  assert.equal(JSON.stringify(p.calls), JSON.stringify([{do: 'send_creation', fields: {company_name: 'A Ltd', company_name_2: 'B Ltd', company_name_3: 'C Ltd', business_activity: 'Trade'}}]));
  assert.deepEqual([p.shown(), p.els['submit-msg'].textContent, p.counts()[1]], ['file-sent', 'sent', 1]);
  p.context.newCreation();
  assert.equal(p.shown(), 'new-company');

  // Refused by the server: the answers stay, the payment is shown.
  p = page([Error('unpaid')]);
  p.context.set({...open}); fill(p.els);
  await p.context.submit();
  assert.deepEqual([p.counts()[0], p.alerts.length, p.els.name1.value], [1, 0, 'A Ltd']);

  // First document: the server opens the company once, then files go to it.
  p = page([{...open, id: 'd7'}]);
  p.context.set({...open, id: null});
  const input = () => ({files: [{name: 'p.jpg', size: 1}], value: 'x'});
  await Promise.all([p.context.upload(input()), p.context.upload(input())]);
  await p.context.upload(input());
  assert.deepEqual([p.calls.length, JSON.stringify(p.uploads)], [1, JSON.stringify([['passport', 'd7'], ['passport', 'd7'], ['passport', 'd7']])]);
  console.log('dashboard-submit: ok');
})().catch(err => { console.error(err); process.exit(1); });
