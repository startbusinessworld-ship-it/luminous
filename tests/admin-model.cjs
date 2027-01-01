const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const M = require('../admin-model.js');
new vm.Script(fs.readFileSync(path.join(__dirname, '../admin-app.js'), 'utf8'));
const DAY = M.DAY, now = Date.parse('2026-12-20T12:00:00Z'), iso = t => new Date(t).toISOString();

const data = {
  profiles: [{id: 'u1', email: 'A@Example.com ', full_name: 'Alice', whatsapp: '+33600000000', created_at: iso(now - 20 * DAY)}],
  dossiers: [{id: 'd1', user_id: 'u1', status: 'documents_received', updated_at: iso(now - 2 * DAY), company_name: 'Alice Ltd'}],
  documents: [{id: 'f1', user_id: 'u1', type: 'passport', status: 'received', uploaded_at: iso(now - DAY)}, {id: 'f0', user_id: 'u1', type: 'passport', status: 'received', uploaded_at: iso(now - 2 * DAY)}, {id: 'f2', user_id: 'u1', type: 'selfie', status: 'received', uploaded_at: iso(now - DAY)}],
  official: [], affiliates: [], referrals: [], payoutRequests: [{id: 'p1', status: 'pending', amount: 149, user_id: 'u1', created_at: iso(now)}],
  leads: [{email: 'lead@example.com', created_at: iso(now - 3 * DAY)}],
  crmClients: [{email: 'china@example.com', full_name: 'Wang', service: 'china', stage: 'filing', updated_at: iso(now - 15 * DAY), created_at: iso(now - 30 * DAY)}],
  enquiries: [{id: 'q1', email: 'Visa@Example.com', name: 'Li', service: 'china_visa', topic: 'Business visa', created_at: iso(now - DAY)}],
  notes: [], tasks: [{id: 't1', email: 'a@example.com', title: 'Call', due_date: '2026-12-20'}]
};
const payments = [
  {stripe_session_id: 's1', email: 'a@example.com', claimed_by: 'u1', amount_paid: 149000, plan: 'formation-1', recorded_at: iso(now - 10 * DAY), country: 'FR'},
  {stripe_session_id: 's1', email: 'a@example.com', amount_paid: 149000, recorded_at: iso(now - 10 * DAY)}, // duplicate ignored
  {stripe_session_id: 's2', email: 'old@example.com', amount_paid: 249000, plan: 'formation-2', recorded_at: iso(now - 200 * DAY), historical: true}
];
const clients = M.buildClients(data, payments);
const by = Object.fromEntries(clients.map(c => [c.key, c]));
assert.equal(by['a@example.com'].revenue, 1490, 'duplicate payments counted once');
assert.equal(by['a@example.com'].stage, 'docs_submitted', 'legacy dossier status mapped');
assert.equal(by['a@example.com'].country, 'FR');
assert.equal(by['a@example.com'].docsToReview, 2, 'an older passport replaced by a newer one is not counted');
assert.equal(by['visa@example.com'].service, 'china_visa', 'enquiry sets the service');
assert.equal(by['visa@example.com'].name, 'Li');
assert.equal(new Date(by['a@example.com'].renewalAt).toISOString().slice(0, 10), '2027-12-10', 'renewal = payment + 1 year');
assert.equal(by['old@example.com'].stage, 'completed', 'old paid order without dossier is treated as done');
assert.equal(new Date(by['old@example.com'].renewalAt).getUTCFullYear(), 2028, 'formation-2 renews after 2 years');
assert.equal(by['lead@example.com'].stage, 'lead');
assert.equal(by['china@example.com'].stage, 'filing', 'manual CRM client keeps its stage');

const todo = M.todos(clients, data, now);
const types = todo.map(t => t.type);
for (const t of ['review', 'payout', 'task', 'lead', 'stuck', 'enquiry']) assert.ok(types.includes(t), 'todo ' + t);
assert.ok(!types.includes('activation'), 'historical orders do not ask for activation');
const review = todo.filter(t => t.type === 'review');
assert.equal(review.length, 1, 'one grouped line per client');
assert.equal(review[0].docs.length, 2);
assert.ok(!types.includes('dossier'), 'submitted file is merged into the grouped line');
const svc = M.serviceStats(payments.concat([{stripe_session_id: 's3', amount_paid: 50000, plan: 'renewal', recorded_at: iso(now - DAY)}]), data.enquiries, now - 30 * DAY, now + DAY);
assert.deepEqual([svc.hong_kong.count, svc.hong_kong.revenue, svc.renewal.count, svc.china_visa.count, svc.china.count], [1, 1490, 1, 1, 0]);
assert.equal(todo[0].priority, 1);

const st = M.periodStats({payments, visits: {'2026-12-19': 100, '2026-12-01': 50}, leads: data.leads, profiles: data.profiles}, 30, now);
assert.equal(st.totals.revenue, 1490);
assert.equal(st.totals.orders, 1);
assert.equal(st.totals.visits, 150);
assert.equal(st.cur.revenue.length, 30);
assert.equal(M.bucket(st.cur.revenue, st.from, 'month').reduce((s, p) => s + p.v, 0), 1490);
assert.equal(M.change(150, 100), 0.5);

const countries = M.countryStats({'2026-12-19': {FR: 80, MA: 20}, '2025-01-01': {US: 999}}, payments, st.from, st.end);
assert.deepEqual(countries.map(r => [r.code, r.visits, r.orders]), [['FR', 80, 1], ['MA', 20, 0]]);
assert.ok(M.matches(by['a@example.com'], 'alice ltd'));

const funnel = M.funnelStats([
  {day: '2026-12-19', step: 'page', seen: 100, stopped: 60}, {day: '2026-12-19', step: 'activity', seen: 40, stopped: 10},
  {day: '2026-12-18', step: 'activity', seen: 10, stopped: 5}, {day: '2026-12-19', step: 'email', seen: 35, stopped: 21},
  {day: '2026-12-19', step: 'other', seen: 4, stopped: 4}, {day: '2026-12-19', step: 'paid', seen: 2, stopped: 2}, {day: '2025-01-01', step: 'activity', seen: 999, stopped: 999}
], st.from, st.end);
const step = key => funnel.steps.find(s => s.key === key);
assert.deepEqual([step('activity').seen, step('activity').stopped, step('activity').rate], [50, 15, .3]);
assert.deepEqual([funnel.other, funnel.worst, step('paid').stopped, step('plan').rate], [4, 'email', 0, null]);
// Who brought each client: order code, sign-up line, account, WhatsApp tag; never the client's own code.
{
  const at = iso(now - DAY), person = (id, extra) => ({id, email: id + '@x.com', full_name: id.toUpperCase(), created_at: at, ...extra});
  const list = M.buildClients({
    profiles: [person('aff'), person('two'), person('signup'), person('account', {referred_by: 'A1'}), person('refused'), person('none')],
    affiliates: [{id: 'A1', user_id: 'aff', referral_code: 'AFF1'}, {id: 'A2', user_id: 'two', referral_code: 'TEAM.TWO'}],
    referrals: [
      {id: 'r1', affiliate_id: 'A1', referred_user_id: 'signup', referred_email: 'signup@x.com', status: 'registered', created_at: at},
      {id: 'r2', affiliate_id: 'A2', referred_email: 'order@x.com', stripe_session_id: 'o1', status: 'pending', commission: 150, created_at: at},
      {id: 'r3', affiliate_id: 'A2', referred_user_id: 'refused', referred_email: 'refused@x.com', status: 'rejected', created_at: at}],
    enquiries: [{email: 'wa@x.com', page: '/hong-kong · Partenaire TEAM.TWO', created_at: at}]
  }, [{stripe_session_id: 'o1', email: 'order@x.com', amount_paid: 149000, plan: 'formation-1', referral_code: 'TEAM.TWO', recorded_at: at},
    {stripe_session_id: 'o2', email: 'aff@x.com', amount_paid: 149000, plan: 'formation-1', referral_code: 'AFF1', recorded_at: at}]);
  const ref = key => list.find(c => c.key === key + '@x.com').referredBy;
  assert.deepEqual(['order', 'signup', 'account', 'wa', 'refused', 'none', 'aff'].map(k => ref(k)?.name || null), ['TWO', 'AFF', 'AFF', 'TWO', 'TWO', null, null]);
  assert.deepEqual([ref('order').referral.commission, ref('account').referral, ref('order').client.key], [150, null, 'two@x.com']);
}
// "Today": each to-do goes to one list; writing to a stuck client takes it off for a week; a refused document waits for the client.
assert.equal(M.queueOf(todo.find(t => t.type === 'review')), 'files');
assert.equal(M.queueOf(todo.find(t => t.type === 'enquiry')), 'requests');
assert.equal(M.queueOf(todo.find(t => t.type === 'stuck')), 'blocked');
const noted = (author) => M.todos(M.buildClients({...data, notes: [{email: 'china@example.com', kind: 'whatsapp', author, created_at: iso(now - DAY)}]}, payments), data, now).some(t => t.type === 'stuck');
assert.equal(noted('Lina'), false); assert.equal(noted('Relance auto'), true, 'an automatic message does not count');
const refused = {...data, documents: [{id: 'f1', user_id: 'u1', type: 'passport', status: 'rejected', uploaded_at: iso(now - DAY)}]};
assert.ok(!M.todos(M.buildClients(refused, payments), refused, now).some(t => ['review', 'dossier'].includes(t.type)));
for (const s of M.ACTIVE) assert.ok(M.GUIDE[s], 'guide for ' + s);

// Clients: latest payment first, whatever the stage; each company of a client shows its own payment; no payment comes last.
{
  const at = n => iso(now - n * DAY);
  const list = M.buildClients({profiles: [{id: 'two', email: 'two@p.com'}], dossiers: [
    {id: 'da', user_id: 'two', company_name: 'A', status: 'documents_received', stripe_session_id: 's1', amount_paid: 149000, order_date: at(40)},
    {id: 'db', user_id: 'two', company_name: 'B', status: 'payment_confirmed', stripe_session_id: 's2', amount_paid: 249000, order_date: at(5)}],
    crmClients: [{email: 'done@p.com', stage: 'completed', created_at: at(300)}, {email: 'manual@p.com', stage: 'payment_confirmed', created_at: at(1)}]},
    [{stripe_session_id: 's1', dossier_id: 'da', email: 'two@p.com', amount_paid: 149000, plan: 'formation-1', recorded_at: at(40)}, {stripe_session_id: 's2', dossier_id: 'db', email: 'two@p.com', amount_paid: 249000, recorded_at: at(5)},
      {stripe_session_id: 's3', email: 'done@p.com', amount_paid: 149000, recorded_at: at(2)}, {stripe_session_id: 's4', email: 'old@p.com', amount_paid: 149000, recorded_at: at(200)}]);
  const rows = M.pipelineItems(list).sort(M.byPayment);
  assert.deepEqual(rows.map(c => c.key[0] + ':' + (M.lastPayment(c)?.amount ?? '-')), ['d:1490', 't:2490', 't:1490', 'o:1490', 'm:-']);
}

// Statistics by calendar month: a finished month against the whole month before, the running month against the same days.
{
  const day = (d, amount = 100000) => ({stripe_session_id: d, email: d + '@m.com', amount_paid: amount, recorded_at: d + 'T12:00:00Z'});
  const pays = [day('2026-11-02'), day('2026-11-30'), day('2026-12-01'), day('2026-12-31'), day('2027-01-02')], at = Date.parse('2027-01-03T09:00:00Z');
  const dec = M.periodStats({payments: pays}, '2026-12', at), jan = M.periodStats({payments: pays}, '2027-01', at), last30 = M.periodStats({payments: pays}, 30, at);
  assert.deepEqual([dec.days, dec.totals.orders, dec.previous.orders, dec.partial], [31, 2, 2, false]);
  assert.deepEqual([jan.days, jan.totals.orders, jan.previous.orders, jan.partial], [3, 1, 1, true]);
  assert.deepEqual([last30.days, last30.totals.orders, last30.previous.orders], [30, 2, 2]);
  assert.deepEqual(M.monthList(pays, at), ['2027-01', '2026-12', '2026-11']);
  assert.deepEqual(M.periodRange('2026-03', Date.parse('2026-03-30T00:00:00Z')).prevEnd, Date.parse('2026-03-01T00:00:00Z'));
}

console.log('PASS: admin model (clients merge, stages, renewals, to-do, period stats, countries) and admin app syntax.');
