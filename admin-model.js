// Luminos admin: pure data model (no DOM). Turns the raw tables into clients, a pipeline,
// a to-do list and time series. Loaded in the browser and by tests/admin-model.cjs.
(function (root) {
  const DAY = 86400000;
  const F = root.LuminosFollowups || (typeof require === 'function' ? require('./followup-texts.js') : null);

  const STAGES = [
    {key: 'lead', label: 'Prospect', short: 'Prospect', color: '#8a94a6'},
    {key: 'payment_confirmed', label: 'Payé, à démarrer', short: 'Payé', color: '#3b6fd8'},
    {key: 'docs_submitted', label: 'Documents reçus', short: 'Docs reçus', color: '#7b52d1'},
    {key: 'docs_verified', label: 'Documents validés', short: 'Docs validés', color: '#9a4fc0'},
    {key: 'filing', label: 'Dépôt en cours', short: 'Dépôt', color: '#c77d14'},
    {key: 'certificate_issued', label: 'Société immatriculée', short: 'Immatriculée', color: '#1f8f7a'},
    {key: 'bank_opened', label: 'Banque / finalisation', short: 'Banque', color: '#2a8a4a'},
    {key: 'completed', label: 'Terminé', short: 'Terminé', color: '#1d6b3a'},
    {key: 'lost', label: 'Perdu / sans suite', short: 'Perdu', color: '#b0b6c0'}
  ];
  const STAGE_INDEX = Object.fromEntries(STAGES.map((s, i) => [s.key, i]));
  const LEGACY = {pending: null, documents_received: 'docs_submitted', under_review: 'docs_verified'};
  const ACTIVE = new Set(['payment_confirmed', 'docs_submitted', 'docs_verified', 'filing', 'certificate_issued', 'bank_opened']);
  const SERVICES = {hong_kong: 'Société Hong Kong', china: 'Société Chine', china_visa: 'Visa Chine', renewal: 'Renouvellement HK', other: 'Autre'};
  const DOC_LABELS = {passport: 'Passeport', selfie: 'Selfie avec passeport', address_proof: 'Justificatif de domicile',
    renewal_passport: 'Passeport (renouvellement)', renewal_selfie: 'Selfie avec passeport (renouvellement)', renewal_address_proof: 'Justificatif de domicile (renouvellement)'};

  const norm = e => String(e || '').trim().toLowerCase();
  const time = v => { const t = Date.parse(v); return Number.isFinite(t) ? t : null; };
  const isoDay = t => new Date(t).toISOString().slice(0, 10);
  const addYears = (t, n) => { const d = new Date(t); d.setUTCFullYear(d.getUTCFullYear() + n); return d.getTime(); };
  const planYears = plan => plan === 'formation-2' ? 2 : 1;
  // Same day n months later (or earlier), kept inside the month: 31 May - 3 months = 28 February.
  const addMonths = (t, n) => { const d = new Date(t), day = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + n); d.setUTCDate(Math.min(day, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate())); return d.getTime(); };

  // The anniversary a renewal payment is for: the last one before the payment, or the next one when it was
  // paid early (clients can pay 3 months ahead; one more month of margin for estimated dates).
  function coveredAnniversary(due, paidAt) {
    const limit = addMonths(paidAt, 4);
    let years = new Date(limit).getUTCFullYear() - new Date(due).getUTCFullYear();
    if (addYears(due, years) > limit) years--;
    return addYears(due, years);
  }

  // Where a client stands: unknown | later | open (3 months before the date) | late | expired (over 90 days) | paid.
  function renewalStatus(x, now = Date.now()) {
    if (x.renewalPaid && now < Math.max(x.renewalPaid.covers, x.renewalPaid.at) + 60 * DAY) return {phase: 'paid', due: x.renewalPaid.covers, next: x.renewalAt};
    const due = x.renewalAt;
    if (!due) return {phase: 'unknown', due: null};
    const opens = addMonths(due, -3);
    return {phase: now < opens ? 'later' : now < due + DAY ? 'open' : now < due + 90 * DAY ? 'late' : 'expired', due, opens};
  }

  // Renewal email to send now: m3 (3 months before) then m1 (1 month before), or null. `row` = what was already sent.
  function renewalEmail(x, row, now = Date.now()) {
    if (x.client.archived || x.unsure || ['lead', 'lost'].includes(x.stage) || !['hong_kong', 'renewal', 'china'].includes(x.service)) return null;
    const {phase, due} = renewalStatus(x, now), sent = row?.emails || {};
    if (phase !== 'open' || sent.m1) return null;
    if (now < addMonths(due, -1)) return sent.m3 ? null : 'm3';
    return sent.m3 && now - time(sent.m3) < 7 * DAY ? null : 'm1';
  }
  // What was saved for this renewal. The date can be corrected by the team, so match within six months.
  const renewalRow = (rows, x, due) => (rows || []).find(r => r.email === x.client.key && (r.dossier_id || null) === x.id && Math.abs(time(r.due_on) - due) < 183 * DAY);

  function normalizeStage(status) {
    if (!status) return null;
    if (status in LEGACY) return LEGACY[status];
    return STAGE_INDEX[status] === undefined ? null : status;
  }

  // A dossier opened by "New company" and not submitted or paid yet.
  const isDraft = d => !normalizeStage(d.status) && !(Number(d.amount_paid) > 0) && !d.company_name;

  // Renewal date of one company: explicit date, else incorporation + years paid at formation, else formation payment
  // + those years (estimated). Each paid renewal covers one anniversary and moves the date to the next one.
  function setRenewal(x, {explicit, incorporated, renewals}) {
    const years = planYears(x.formation?.plan);
    x.renewalEstimated = !explicit && !incorporated;
    x.renewalAt = explicit || (incorporated ? addYears(incorporated, years) : x.formation ? addYears(time(x.formation.recorded_at), years) : null);
    x.renewalPaid = null;
    for (const at of renewals.filter(Boolean).sort((a, b) => a - b)) {
      const covers = x.renewalAt ? coveredAnniversary(x.renewalAt, at) : at;
      x.renewalPaid = {at, covers};
      x.renewalAt = Math.max(x.renewalAt || 0, addYears(covers, 1));
    }
  }

  // Companies of a client: one per dossier, plus one with no dossier (id null) for orders made before the client space.
  // Nothing is guessed: what cannot be tied to one company goes to c.unassigned and the team decides.
  // `several` = more than one formation paid without a dossier: reminded once, on the date of the first one.
  function buildCompanies(c) {
    const payments = c.payments.filter(p => !p.refunded), refunded = c.payments.filter(p => p.refunded); // given back = no company to renew
    const byDate = (a, b) => (time(a.order_date) || 0) - (time(b.order_date) || 0);
    const real = c.dossiers.filter(d => !isDraft(d)).sort(byDate);
    const free = payments.filter(p => !c.dossiers.some(d => linked(p, d)));
    let formations = free.filter(p => /^formation/.test(p.plan || ''));
    if (!formations.length && !real.length && c.service === 'hong_kong' && payments[0] && !['renewal', 'accounting'].includes(payments[0].plan)) formations = [payments[0]];
    c.companies = real.map(d => {
      let formation = payments.find(p => linked(p, d) && p.plan !== 'renewal');
      if (!formation && d.product_type !== 'renewal' && Number(d.amount_paid) > 0 && !refunded.some(p => linked(p, d))) formation = {recorded_at: d.order_date, plan: Number(d.amount_paid) === 249000 ? 'formation-2' : 'formation-1'};
      return {id: d.id, client: c, dossier: d, name: d.company_name || (real.length === 1 ? c.company : '') || '', service: (real.length === 1 && c.crm?.service) || d.service || 'hong_kong',
        stage: c.stage === 'lost' ? 'lost' : normalizeStage(d.status) || 'payment_confirmed', formation, documents: [], official: []};
    });
    // Orders paid by an old link: each goes to the dossier without payment closest in time.
    for (const x of c.companies) if (!x.formation && x.dossier.product_type !== 'renewal' && formations.length) {
      const at = time(x.dossier.order_date) || 0;
      // A company already in progress was not paid by an order made long after: that one is for a new company.
      const near = formations.filter(p => ['docs_submitted', 'docs_verified'].includes(x.stage) || !(time(p.recorded_at) - at > 30 * DAY))
        .sort((a, b) => Math.abs(time(a.recorded_at) - at) - Math.abs(time(b.recorded_at) - at));
      if (near.length) x.formation = formations.splice(formations.indexOf(near[0]), 1)[0];
    }
    c.unusedFormations = formations.filter(p => /^formation/.test(p.plan || '')); // paid, no company opened with it yet
    const loose = c.documents.some(d => !d.dossier_id) || c.official.some(d => !d.dossier_id);
    if (formations.length || (!real.length && ((c.isPaid && !(refunded.length && !payments.length)) || loose || c.crm?.renewal_date || c.crm?.incorporation_date)))
      c.companies.unshift({id: null, client: c, dossier: null, name: (!real.length && c.company) || '', service: c.service || 'hong_kong', stage: real.length ? 'completed' : c.stage,
        formation: formations.sort((a, b) => time(a.recorded_at) - time(b.recorded_at))[0], several: formations.length > 1, documents: [], official: []});
    const only = c.companies.length === 1 ? c.companies[0] : null;
    const old = c.companies.find(x => !x.id), firstDossier = real.length ? time(real[0].order_date) : null;
    c.unassigned = [];
    for (const list of ['documents', 'official']) for (const d of c[list]) {
      if (d.dossier_id && !c.companies.some(x => x.id === d.dossier_id)) continue; // draft in progress
      const at = time(d.uploaded_at || d.created_at);
      const x = d.dossier_id ? c.companies.find(y => y.id === d.dossier_id) : only || (old && at && firstDossier && at < firstDossier ? old : null);
      if (x) x[list].push(d); else c.unassigned.push({...d, table: list === 'official' ? 'official_documents' : 'documents'});
    }
    const paid = payments.filter(p => p.plan === 'renewal');
    const lost = !only && paid.some(p => !c.companies.some(x => x.id && linked(p, x.dossier)) && Date.now() - time(p.recorded_at) < 450 * DAY);
    for (const x of c.companies) {
      if (lost) x.unsure = true; // a recent renewal payment could be for any of them
      const crm = only || !x.id ? c.crm : null;
      const own = paid.filter(p => only || (x.id && linked(p, x.dossier))).map(p => time(p.recorded_at));
      // The offer of the last year paid: it says what the next one costs and includes (lib/plans.js).
      const years = [x.formation, ...paid.filter(p => only || (x.id && linked(p, x.dossier)))].filter(Boolean).sort((a, b) => time(b.recorded_at) - time(a.recorded_at));
      x.bookkeeping = years[0]?.accounting || 'none';
      // The yearly payment of the offers of December 30, 2026. The old monthly accounting is another subscription.
      x.subscription = years.find(p => p.stripe_subscription_id && p.accounting !== 'monthly')?.stripe_subscription_id || null;
      if (!own.length && x.dossier?.product_type === 'renewal') own.push(time(x.dossier.order_date));
      setRenewal(x, {explicit: time(x.dossier?.renewal_date || crm?.renewal_date), incorporated: time(x.dossier?.incorporation_date || crm?.incorporation_date), renewals: own});
    }
    c.renewalsPaid = paid.length;
  }

  // May this client send a new company file? One paid formation opens one creation.
  // open = a company waiting for its documents, or a recent payment not used yet. locked = to pay first; `waiting` is a
  // file already sent without payment. Older orders without a dossier were handled before the client space: the team opens those.
  const CREDIT_DAYS = 90;
  function creationStatus(c, now = Date.now()) {
    const mine = c.dossiers.filter(d => d.product_type !== 'renewal').sort((a, b) => (time(a.order_date) || 0) - (time(b.order_date) || 0));
    const refunded = d => c.payments.some(p => p.refunded && (p.dossier_id === d.id || (d.stripe_session_id && p.stripe_session_id === d.stripe_session_id)));
    const paid = mine.find(d => normalizeStage(d.status) === 'payment_confirmed' && !refunded(d)), draft = mine.find(d => !normalizeStage(d.status)) || null;
    const payment = paid ? null : c.unusedFormations.find(p => now - time(p.recorded_at) < CREDIT_DAYS * DAY) || null;
    const waiting = c.companies.find(x => x.id && !x.formation && x.service === 'hong_kong' && x.dossier.product_type !== 'renewal' && ['docs_submitted', 'docs_verified'].includes(x.stage)) || null;
    return {state: paid || payment ? 'open' : 'locked', dossier: paid || draft, payment, waiting};
  }

  // Who brought this client, read in the same order as the commission (lib/referral.js): the paid order, the sign-up or
  // order line, the account, then a request sent from the site with a partner tag. null = no affiliate.
  // `referral` is the line that carries the commission, when there is one.
  const REFERRAL_RANK = {paid: 0, approved: 1, pending: 2, registered: 3, rejected: 4};
  function referrer(c, byId, byCode, byUser) {
    const lines = c.referrals.slice().sort((a, b) => (REFERRAL_RANK[a.status] ?? 3) - (REFERRAL_RANK[b.status] ?? 3) || time(b.created_at) - time(a.created_at));
    const code = v => byCode.get(String(v || '').trim().toUpperCase());
    const affiliate = [
      ...c.payments.slice().reverse().map(p => code(p.referral_code)),
      ...lines.filter(r => r.status !== 'rejected').map(r => byId.get(r.affiliate_id)),
      byId.get(c.profile?.referred_by),
      ...c.enquiries.map(q => code(String(q.page || '').split('Partenaire ')[1])),
      ...lines.map(r => byId.get(r.affiliate_id))
    ].find(a => a && !(c.profile && a.user_id === c.profile.id));
    if (!affiliate) return null;
    const owner = byUser.get(affiliate.user_id);
    return {affiliate, code: affiliate.referral_code || '', client: owner || null, name: owner?.name || owner?.email || affiliate.referral_code || '',
      referral: lines.find(r => r.affiliate_id === affiliate.id) || null, lines: lines.filter(r => r.affiliate_id === affiliate.id && r.status !== 'registered')};
  }

  // Merge every source into one record per email address.
  function buildClients(data, sitePayments) {
    const clients = new Map();
    const get = (email) => {
      const key = norm(email);
      if (!key) return null;
      if (!clients.has(key)) clients.set(key, {key, email: key, name: '', phone: '', country: '', company: '', payments: [], dossiers: [], documents: [], official: [], enquiries: [], notes: [], tasks: [], referrals: [], revenue: 0, createdAt: null, sources: new Set()});
      return clients.get(key);
    };
    const touch = (c, t) => { if (t && (!c.createdAt || t < c.createdAt)) c.createdAt = t; };
    const byUser = new Map();

    for (const p of data.profiles || []) {
      const c = get(p.email); if (!c) continue;
      c.profile = p; byUser.set(p.id, c); c.sources.add('account');
      c.name = c.name || p.full_name || [p.first_name, p.last_name].filter(Boolean).join(' ');
      c.phone = c.phone || p.whatsapp || p.phone || '';
      c.country = c.country || p.country || '';
      touch(c, time(p.created_at));
    }
    for (const d of data.dossiers || []) {
      const c = byUser.get(d.user_id); if (!c) continue;
      c.dossiers.push(d);
      // The client's main dossier is the last one that moved. A creation just started (draft) never hides a real one.
      const newer = !c.dossier || time(d.updated_at || d.order_date) > time(c.dossier.updated_at || c.dossier.order_date);
      if (!c.dossier || (isDraft(d) === isDraft(c.dossier) ? newer : isDraft(c.dossier))) c.dossier = d;
    }
    const payments = sitePayments || data.payments || [];
    const seen = new Set(), byPayment = new Map();
    for (const pay of payments) {
      if (seen.has(pay.stripe_session_id)) continue; seen.add(pay.stripe_session_id);
      const c = (pay.claimed_by && byUser.get(pay.claimed_by)) || get(pay.email); if (!c) continue;
      c.payments.push(pay); c.sources.add('payment'); if (pay.stripe_session_id) byPayment.set(pay.stripe_session_id, c);
      c.company = c.company || pay.company_name || '';
      c.country = c.country || pay.country || '';
      c.revenue += (Number(pay.amount_paid) || 0) / 100;
      touch(c, time(pay.recorded_at));
    }
    for (const lead of data.leads || []) {
      const c = get(lead.email); if (!c) continue;
      c.lead = lead; c.sources.add('lead'); touch(c, time(lead.created_at));
    }
    for (const q of data.enquiries || []) {
      const c = get(q.email); if (!c) continue;
      c.enquiries.push(q); c.sources.add('enquiry');
      c.name = c.name || q.name || ''; c.phone = c.phone || q.phone || '';
      touch(c, time(q.created_at));
    }
    for (const row of data.crmClients || []) {
      const c = get(row.email); if (!c) continue;
      c.crm = row; c.sources.add('crm');
      if (row.full_name) c.name = row.full_name;
      if (row.phone) c.phone = row.phone;
      if (row.country) c.country = row.country;
      if (row.company) c.company = row.company;
      touch(c, time(row.created_at));
    }
    for (const doc of data.documents || []) { const c = byUser.get(doc.user_id); if (c) c.documents.push(doc); }
    for (const doc of data.official || []) { const c = byUser.get(doc.user_id); if (c) c.official.push(doc); }
    for (const n of data.notes || []) { const c = clients.get(norm(n.email)); if (c) c.notes.push(n); }
    for (const t of data.tasks || []) { const c = clients.get(norm(t.email)); if (c) c.tasks.push(t); }
    for (const f of data.followups || []) { const c = clients.get(norm(f.email)); if (c) c.followup = f; }
    const active = activeAffiliates(data);
    const affiliateByUser = new Map(active.map(a => [a.user_id, a]));
    const affiliateById = new Map((data.affiliates || []).map(a => [a.id, a]));
    const affiliateByCode = new Map((data.affiliates || []).filter(a => a.referral_code).map(a => [a.referral_code.toUpperCase(), a]));
    // The account and the e-mail of a sign-up can be two records (paid with another address): the line counts for both.
    for (const r of data.referrals || []) for (const c of new Set([byUser.get(r.referred_user_id), clients.get(norm(r.referred_email)), byPayment.get(r.stripe_session_id)])) if (c) c.referrals.push(r);

    for (const c of clients.values()) {
      c.payments.sort((a, b) => time(a.recorded_at) - time(b.recorded_at));
      c.enquiries.sort((a, b) => time(b.created_at) - time(a.created_at));
      // A client can send the same kind of document several times: only the latest one of each kind counts, per company.
      c.documents.sort((a, b) => time(b.uploaded_at) - time(a.uploaded_at));
      const kinds = new Set();
      for (const d of c.documents) { const k = (d.dossier_id || '') + '|' + (d.type || d.name || d.id); d.superseded = kinds.has(k); kinds.add(k); }
      c.currentDocs = c.documents.filter(d => !d.superseded);
      c.company = c.company || c.dossier?.company_name || '';
      c.affiliate = c.profile ? affiliateByUser.get(c.profile.id) : null;
      c.referredBy = referrer(c, affiliateById, affiliateByCode, byUser);
      c.isPaid = c.payments.length > 0 || (c.dossier && Number(c.dossier.amount_paid) > 0);
      c.firstPaidAt = c.payments.length ? time(c.payments[0].recorded_at) : null;
      c.lastPaidAt = c.payments.length ? time(c.payments[c.payments.length - 1].recorded_at) : null;
      if (!c.revenue && c.dossier?.amount_paid) c.revenue = Number(c.dossier.amount_paid) / 100;
      const crmStage = normalizeStage(c.crm?.stage);
      const dossierStage = normalizeStage(c.dossier?.status);
      // Paid long ago with no website dossier nor CRM stage (orders from before the client space): treated as done.
      const oldPaid = c.isPaid && !dossierStage && !crmStage && c.lastPaidAt && Date.now() - c.lastPaidAt > 90 * DAY;
      c.stage = crmStage === 'lost' ? 'lost' : dossierStage || crmStage || (oldPaid ? 'completed' : c.isPaid ? 'payment_confirmed' : 'lead');
      c.stageChangedAt = Math.max(time(c.dossier?.updated_at) || 0, time(c.crm?.updated_at) || 0, c.lastPaidAt || 0, c.createdAt || 0) || null;
      c.service = c.crm?.service || c.dossier?.service || (c.payments.some(p => p.plan === 'renewal') && !c.payments.some(p => /^formation/.test(p.plan || '')) ? 'renewal' : (c.isPaid ? 'hong_kong' : c.enquiries[0]?.service || ''));
      c.assigned = c.crm?.assigned_to || c.dossier?.assigned_to || '';
      c.archived = !!c.crm?.archived;
      buildCompanies(c);
      // Next renewal of the client = the earliest of their companies.
      const next = c.companies.filter(x => x.renewalAt).sort((x, y) => x.renewalAt - y.renewalAt)[0];
      c.renewalAt = next?.renewalAt || null;
      c.renewalEstimated = !!next?.renewalEstimated;
      const times = [c.createdAt, c.lastPaidAt, ...c.enquiries.map(q => time(q.created_at)), ...c.notes.map(n => time(n.created_at)), ...c.documents.map(d => time(d.uploaded_at)), time(c.dossier?.updated_at)].filter(Boolean);
      c.lastActivity = times.length ? Math.max(...times) : null;
      c.openTasks = c.tasks.filter(t => !t.done_at).length;
      c.toReview = c.currentDocs.filter(d => (d.status || 'received') === 'received');
      c.docsToReview = c.toReview.length;
      c.sources = [...c.sources];
    }
    return [...clients.values()];
  }

  function timeline(c) {
    const items = [];
    for (const n of c.notes) items.push({at: time(n.created_at), kind: n.kind || 'note', text: n.body, author: n.author, id: n.id, editable: true});
    if (c.profile?.created_at) items.push({at: time(c.profile.created_at), kind: 'system', text: 'Compte client créé sur le site'});
    if (c.lead?.created_at) items.push({at: time(c.lead.created_at), kind: 'system', text: 'Formulaire de contact rempli'});
    for (const p of c.payments) items.push({at: time(p.recorded_at), kind: 'payment', text: 'Paiement ' + money((Number(p.amount_paid) || 0) / 100) + (p.plan ? ' · ' + planLabel(p.plan) : '')});
    for (const d of c.documents) items.push({at: time(d.uploaded_at), kind: 'document', text: 'Document envoyé par le client : ' + (DOC_LABELS[d.type] || d.name || 'document') + (d.superseded ? ' (remplacé depuis)' : '')});
    for (const q of c.enquiries) items.push({at: time(q.created_at), kind: 'enquiry', text: 'Demande ' + (SERVICES[q.service] || '') + (q.topic ? ' (' + q.topic + ')' : '') + (q.message ? ' : ' + q.message : '')});
    for (const d of c.official) items.push({at: time(d.created_at), kind: 'document', text: 'Document officiel mis à disposition : ' + (d.name || d.doc_type)});
    if (c.dossier?.status === 'docs_submitted' && c.dossier.updated_at) items.push({at: time(c.dossier.updated_at), kind: 'system', text: 'Le client a soumis son dossier (noms de société et activité)'});
    return items.filter(i => i.at).sort((a, b) => b.at - a.at);
  }

  const money = (n, currency = 'USD') => new Intl.NumberFormat(api.locale || 'fr-FR', {style: 'currency', currency, maximumFractionDigits: n % 1 ? 2 : 0}).format(n || 0);
  // What a referral line was paid for: the plan of the order. A Stripe invoice (in_…) without one is a month of accounting.
  const referralService = (r, payments) => { const plan = (payments || []).find(p => p.stripe_session_id && p.stripe_session_id === r.stripe_session_id)?.plan; return plan ? planLabel(plan) : /^in_/.test(r.stripe_session_id || '') ? 'Comptabilité' : ''; };
  const planLabel = plan => ({'formation-1': 'Création HK 1 an', 'formation-2': 'Création HK 2 ans', 'formation-complete': 'Création HK, compta et audit', 'formation-growth': 'Création HK, compta et audit, forte activité', renewal: 'Renouvellement'})[plan] || plan;

  // Every renewal email due now, with its company and what was already sent.
  function renewalEmails(clients, rows, now = Date.now()) {
    return clients.flatMap(c => c.companies).map(x => { const row = x.renewalAt ? renewalRow(rows, x, x.renewalAt) : null; return {x, row, step: renewalEmail(x, row, now)}; }).filter(e => e.step);
  }

  // Language to write to a client: the one of their requests, else the one of their country, else English.
  const COUNTRY_LANG = {FR: 'fr', BE: 'fr', LU: 'fr', MC: 'fr', MA: 'fr', DZ: 'fr', TN: 'fr', SN: 'fr', CI: 'fr', CM: 'fr', GA: 'fr', BJ: 'fr', TG: 'fr', ML: 'fr', BF: 'fr', CG: 'fr', CD: 'fr', GN: 'fr', MG: 'fr', RE: 'fr', GP: 'fr', MQ: 'fr', GF: 'fr',
    ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', EC: 'es', UY: 'es', BO: 'es', PY: 'es', VE: 'es', CR: 'es', PA: 'es', DO: 'es', GT: 'es', CN: 'zh', TW: 'zh'};
  const clientLang = c => c.enquiries[0]?.lang || COUNTRY_LANG[String(c.country || '').toUpperCase()] || F?.phoneLang(c.phone) || c.followup?.lang || 'en';

  // One pipeline card per company when a client has several dossiers.
  function pipelineItems(clients) {
    return clients.flatMap(c => {
      const own = c.companies.filter(x => x.dossier);
      return own.length < 2 ? [c] : own.map(x => Object.assign(Object.create(c), {dossier: x.dossier, stage: x.stage, company: x.name, service: x.service, stageChangedAt: time(x.dossier.updated_at) || c.stageChangedAt}));
    });
  }

  const linked = (p, d) => p.dossier_id === d.id || (d.stripe_session_id && p.stripe_session_id === d.stripe_session_id);
  // The payment shown for a client, or for one of their companies when they have several: {at, amount, plan, refunded}, null when unknown.
  function lastPayment(c) {
    const d = c.dossier, own = c.companies.filter(x => x.dossier).length > 1 && d ? c.payments.filter(p => linked(p, d)) : c.payments;
    const p = own[own.length - 1];
    if (p) return {at: time(p.recorded_at), amount: (Number(p.amount_paid) || 0) / 100, plan: p.plan || '', refunded: !!p.refunded};
    if (d && Number(d.amount_paid) > 0) return {at: time(d.order_date) || time(d.created_at), amount: Number(d.amount_paid) / 100, plan: '', refunded: false};
    return null;
  }
  // Latest payment first; people with no known payment come last, newest contact first.
  const byPayment = (a, b) => (lastPayment(b)?.at || 0) - (lastPayment(a)?.at || 0) || (b.createdAt || 0) - (a.createdAt || 0);

  // Every client who opens the Affiliate tab has a link. Affiliates are the ones who use it: a click, a referral, a gain or a Stripe account.
  function activeAffiliates(data) {
    const used = new Set((data.referrals || []).map(r => r.affiliate_id)), stripe = new Set((data.payoutInfo || []).filter(p => p.stripe_account_id).map(p => p.user_id));
    return (data.affiliates || []).filter(a => (!('joined_at' in a) || a.joined_at) && (a.clicks > 0 || a.total_earned > 0 || used.has(a.id) || stripe.has(a.user_id)));
  }

  // Follow-up status of a client: which step is due on WhatsApp now (or null).
  function followupTodo(c, settings, now = Date.now()) {
    const since = time(settings?.since);
    if (!F || !since || c.archived || c.stage === 'lost') return null;
    const f = c.followup || {};
    if (f.stopped_at || f.unsubscribed_at || !String(c.phone || '').replace(/[^\d]/g, '')) return null;
    if (c.stage === 'lead' && !c.isPaid && !c.affiliate?.joined_at && c.createdAt >= since) {
      const step = F.dueStep(c.createdAt, now, f.whatsapp_sent || {});
      return step ? {type: 'followup', step, priority: 1, client: c, at: c.createdAt + F.STEPS.find(s => s.key === step).after, title: 'Relance WhatsApp J+' + step.slice(1) + ' (prospect)'} : null;
    }
    if (c.stage === 'completed' && settings.reviewUrl && !f.review_whatsapp_at && c.stageChangedAt >= since && now - c.stageChangedAt < 30 * DAY)
      return {type: 'followup', step: 'review', priority: 2, client: c, at: c.stageChangedAt, title: 'Demander un avis client sur WhatsApp'};
    return null;
  }

  // Prospect who came before the follow-ups were switched on and was never written to: gets the 'old' message once.
  // Left out: clients, affiliates, stopped or unsubscribed people, our own addresses, anyone in touch in the last 14 days.
  function oldLead(c, settings, now = Date.now(), channel = 'email_sent') {
    const since = time(settings?.since), f = c.followup || {};
    return !!since && c.stage === 'lead' && !c.isPaid && !c.archived && !c.affiliate?.joined_at && c.createdAt < since
      && !f.stopped_at && !f.unsubscribed_at && !f[channel]?.old && !/luminos|winchine|startbusiness/.test(c.key)
      && !c.enquiries.some(q => now - time(q.created_at) < 14 * DAY)
      && !c.notes.some(n => n.author !== 'Relance auto' && now - time(n.created_at) < 14 * DAY);
  }

  // Someone of the team wrote, called or met this person since then: no need to ask for it again.
  const contacted = (c, since) => c.notes.some(n => ['call', 'whatsapp', 'email', 'meeting'].includes(n.kind) && !AUTO_AUTHORS.includes(n.author) && time(n.created_at) > since);
  // Which list of "Today" a to-do goes to.
  const QUEUE = {review: 'files', document: 'files', dossier: 'files', activation: 'files', unassigned: 'files', enquiry: 'requests', lead: 'requests', followup: 'followups', stuck: 'blocked', renewal: 'blocked', payout: 'tasks', referral: 'tasks'};
  const queueOf = t => t.type === 'task' ? (t.priority === 1 && t.client?.isPaid ? 'files' : 'tasks') : QUEUE[t.type] || 'tasks';
  // What the team has to do at each stage of a Hong Kong company. `wait`: the ball is with the client.
  const GUIDE = {
    payment_confirmed: {title: 'Demande au client d\'envoyer son dossier', text: 'Il a payé. Il doit maintenant remplir son dossier dans son espace. Il manque encore :', next: 'Attend le dossier du client', done: 'Dossier reçu', wait: true},
    docs_submitted: {title: 'Vérifie le dossier du client', text: 'Relis les noms de société et l\'activité. Quand les 3 documents sont validés, le dossier avance tout seul.', next: 'Vérifier les documents', done: 'Tout est validé'},
    docs_verified: {title: 'Lance le dépôt de la société', text: 'Vérifie que le premier nom choisi est libre, puis dépose la demande au registre de Hong Kong.', next: 'Lancer le dépôt', done: 'Dépôt lancé'},
    filing: {title: 'Attends le certificat du registre', text: 'Rien à faire tant que le registre n\'a pas répondu. Quand le certificat arrive, passe à l\'étape suivante.', next: 'Attend le registre', done: 'Certificat reçu'},
    certificate_issued: {title: 'Envoie les documents officiels au client', text: 'Dépose le certificat, les statuts et le Business Registration dans l\'onglet « Société et documents ». Ensuite, aide-le pour la banque.', next: 'Envoyer les documents officiels', done: 'Documents envoyés, passer à la banque'},
    bank_opened: {title: 'Aide le client à finir sa demande de compte', text: 'Quand il a tout reçu et n\'a plus besoin de toi, termine le dossier.', next: 'Aider pour la banque', done: 'Terminer le dossier'}
  };

  // Automatic + manual to-do items, most urgent first.
  function todos(clients, data, now = Date.now()) {
    const out = [];
    const push = (o) => out.push({priority: 2, ...o});
    for (const c of clients) {
      if (c.archived || c.stage === 'lost') continue;
      // One line per client for everything it sent: documents (latest of each kind) and the submitted file.
      const docs = c.toReview;
      const submitted = c.stage === 'docs_submitted';
      if (docs.length) {
        const names = docs.map(d => DOC_LABELS[d.type] || d.name || 'document').join(', ');
        push({type: 'review', priority: 1, client: c, at: Math.max(...docs.map(d => time(d.uploaded_at) || 0)), docs,
          title: (submitted ? 'Dossier envoyé : ' : '') + (docs.length > 1 ? docs.length + ' documents à vérifier' : '1 document à vérifier') + ' (' + names + ')' + (submitted ? ' + noms de société' : '')});
      }
      const reminded = time(data.clientEmailSettings?.since) && c.lastPaidAt >= time(data.clientEmailSettings.since) && !(c.followup?.stopped_at && c.followup.stop_reason === 'team');
      if (c.isPaid && !c.profile && c.lastPaidAt && now - c.lastPaidAt > (reminded ? 8 * DAY : DAY) && now - c.lastPaidAt < 45 * DAY && !c.payments.every(p => p.historical) && !c.crm)
        push({type: 'activation', priority: 1, client: c, at: c.firstPaidAt, title: reminded ? "A payé, 3 e-mails envoyés, espace toujours pas activé : l'appeler" : "A payé mais n'a pas encore activé son espace client : le relancer"});
      // A refused document is with the client: nothing for the team until it comes back (or 10 days pass).
      if (submitted && !docs.length && !c.currentDocs.some(d => d.status === 'rejected'))
        push({type: 'dossier', priority: 1, client: c, at: c.stageChangedAt, title: 'Dossier soumis : vérifier les noms de société et lancer la suite'});
      else if (ACTIVE.has(c.stage) && c.stageChangedAt && now - c.stageChangedAt > 10 * DAY && !contacted(c, now - 7 * DAY))
        push({type: 'stuck', priority: 2, client: c, at: c.stageChangedAt, title: 'Dossier sans avancée depuis ' + Math.floor((now - c.stageChangedAt) / DAY) + ' jours (' + stageLabel(c.stage) + ')'});
      // Prospect follow-ups by WhatsApp (D+1, D+3, D+7) and the review request once the file is complete.
      const fu = followupTodo(c, data.followupSettings, now);
      if (fu) push(fu);
      const q = c.enquiries[0];
      if (fu && fu.type === 'followup') { /* the follow-up replaces the "reply / call back" line */ }
      else if (q && c.stage === 'lead' && now - time(q.created_at) < 21 * DAY && !c.notes.some(n => time(n.created_at) > time(q.created_at)))
        push({type: 'enquiry', priority: now - time(q.created_at) < 3 * DAY ? 1 : 2, client: c, at: time(q.created_at), title: 'Nouvelle demande « ' + (SERVICES[q.service] || q.service) + ' » : répondre'});
      else if (c.stage === 'lead' && c.lead && now - time(c.lead.created_at) < 21 * DAY && !c.notes.length)
        push({type: 'lead', priority: 2, client: c, at: time(c.lead.created_at), title: 'Nouveau contact à rappeler'});
      for (const x of c.companies) if (x.renewalAt && x.renewalAt - now < 60 * DAY && x.renewalAt - now > -90 * DAY && x.stage !== 'lead')
        push({type: 'renewal', priority: x.renewalAt < now ? 1 : 2, client: c, at: x.renewalAt, company: c.companies.length > 1 ? x.name : '', title: (x.renewalAt < now ? 'Renouvellement dépassé depuis le ' : 'Renouvellement le ') + new Date(x.renewalAt).toLocaleDateString(api.locale || 'fr-FR') + (x.renewalEstimated ? ' (estimé)' : '')});
      if (c.unassigned.length)
        push({type: 'unassigned', priority: 2, client: c, at: null, title: 'Documents à rattacher à une société (' + c.unassigned.length + ')'});
    }
    const affiliates = new Map((data.affiliates || []).map(a => [a.id, a]));
    const profiles = new Map((data.profiles || []).map(p => [p.id, p]));
    for (const r of data.payoutRequests || []) if (r.status === 'pending')
      push({type: 'payout', priority: 1, at: time(r.created_at), title: 'Payer la commission de ' + (profiles.get(r.user_id)?.full_name || profiles.get(r.user_id)?.email || 'un affilié') + ' (' + money(r.amount) + ')', payout: r, affiliate: affiliates.get(r.affiliate_id)});
    for (const r of data.referrals || []) if (r.status === 'pending')
      push({type: 'referral', priority: 2, at: time(r.created_at), title: 'Valider la commission pour la commande de ' + (r.referred_email || 'un client'), referral: r});
    for (const t of data.tasks || []) if (!t.done_at) {
      const c = clients.find(x => x.key === norm(t.email));
      const due = time(t.due_date);
      push({type: 'task', priority: due && due < now + DAY ? 1 : 3, client: c, at: due, title: t.title, task: t});
    }
    return out.sort((a, b) => a.priority - b.priority || (a.at || Infinity) - (b.at || Infinity));
  }

  // ---------- Sales ----------
  const SALES = [
    {key: 'new', label: 'Nouveau', color: '#8a94a6'}, {key: 'contacted', label: 'Contacté', color: '#3b6fd8'},
    {key: 'talking', label: 'En discussion', color: '#7b52d1'}, {key: 'quote', label: 'Devis envoyé', color: '#c77d14'}
  ];
  const AUTO_AUTHORS = ['Relance auto', 'Client', 'Site'];
  // Set by the team, else "contacted" once someone wrote, called or met the prospect.
  function salesStage(c) {
    if (SALES.some(s => s.key === c.crm?.sales_stage)) return c.crm.sales_stage;
    return c.notes.some(n => ['call', 'whatsapp', 'email', 'meeting'].includes(n.kind) && !AUTO_AUTHORS.includes(n.author)) ? 'contacted' : 'new';
  }
  // Value of the deal in USD: the one typed by the team, else the 1-year formation for Hong Kong. China and visas are on quote.
  function dealValue(c) {
    const typed = Number(c.crm?.deal_amount);
    if (typed > 0) return {amount: typed, estimated: false};
    return {amount: ['hong_kong', ''].includes(c.service) ? 1490 : 0, estimated: true};
  }
  // Prospects worth following: recent ones, and those the team works on.
  function salesClients(clients, now = Date.now()) {
    return clients.filter(c => c.stage === 'lead' && !c.isPaid && !c.archived && !c.affiliate?.joined_at &&
      (c.crm || c.lead && now - time(c.lead.created_at) < 45 * DAY || c.enquiries.length && now - time(c.enquiries[0].created_at) < 60 * DAY));
  }
  // Open task with the closest date = next step with this client.
  const nextTask = c => c.tasks.filter(t => !t.done_at).sort((a, b) => (time(a.due_date) || Infinity) - (time(b.due_date) || Infinity))[0] || null;

  // ---------- Files that move on by themselves ----------
  const CREATION_DOCS = ['passport', 'selfie', 'address_proof'];
  // Latest document of each kind for one company. Documents without company count when the client has only one.
  function companyDocs(documents, dossierId, only) {
    const last = {};
    for (const d of documents.slice().sort((a, b) => time(a.uploaded_at) - time(b.uploaded_at))) if (d.dossier_id === dossierId || (only && !d.dossier_id)) last[d.type] = d;
    return last;
  }
  // Submitted, paid, and its three documents approved: ready to be filed.
  function readyToFile(dossier, documents, only) {
    if (normalizeStage(dossier.status) !== 'docs_submitted' || !(Number(dossier.amount_paid) > 0) || dossier.product_type === 'renewal' || (dossier.service || 'hong_kong') !== 'hong_kong') return false;
    const last = companyDocs(documents, dossier.id, only);
    return CREATION_DOCS.every(k => last[k]?.status === 'verified');
  }
  // What a paid company still has to send. `form` = names and activity.
  function missingItems(x) {
    const last = {};
    for (const d of x.documents) if (!last[d.type] || time(d.uploaded_at) > time(last[d.type].uploaded_at)) last[d.type] = d;
    return [...(x.dossier?.company_name_2 && x.dossier?.business_activity ? [] : ['form']), ...CREATION_DOCS.filter(k => !last[k] || last[k].status === 'rejected')];
  }

  const stageLabel = key => STAGES[STAGE_INDEX[key]]?.label || key;

  // Daily buckets between two timestamps.
  function daily(items, from, to, valueOf = () => 1) {
    const days = Math.max(1, Math.round((to - from) / DAY));
    const values = new Array(days).fill(0);
    for (const item of items) {
      const t = item.t;
      if (t === null || t < from || t >= to) continue;
      values[Math.min(days - 1, Math.floor((t - from) / DAY))] += valueOf(item);
    }
    return values;
  }

  // Group a daily series into weeks or months for long periods.
  function bucket(values, from, unit) {
    if (unit === 'day') return values.map((v, i) => ({t: from + i * DAY, v}));
    const out = [];
    values.forEach((v, i) => {
      const d = new Date(from + i * DAY);
      if (unit === 'week') d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
      else d.setUTCDate(1);
      const t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
      const last = out[out.length - 1];
      if (last && last.t === t) last.v += v; else out.push({t, v});
    });
    return out;
  }

  function startOfDay(t) { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); }

  function unique(payments) {
    const seen = new Set();
    return (payments || []).filter(p => !p.stripe_session_id || (seen.has(p.stripe_session_id) ? false : seen.add(p.stripe_session_id)));
  }

  // days = a number of days up to today, or a calendar month 'YYYY-MM'. The running month stops today and is compared with the same days of the month before.
  function periodRange(days, now = Date.now()) {
    const tomorrow = startOfDay(now) + DAY;
    if (typeof days === 'number') { const from = tomorrow - days * DAY; return {from, end: tomorrow, prevFrom: from - days * DAY, prevEnd: from, days, partial: false}; }
    const [y, m] = days.split('-').map(Number), from = Date.UTC(y, m - 1, 1), full = Date.UTC(y, m, 1), prevFrom = Date.UTC(y, m - 2, 1);
    const end = Math.min(full, tomorrow), partial = end < full;
    return {from, end, prevFrom, prevEnd: partial ? Math.min(from, prevFrom + (end - from)) : from, days: Math.round((end - from) / DAY), partial};
  }
  // Months to choose from, newest first: from the first payment to now.
  function monthList(payments, now = Date.now()) {
    const first = Math.min(now, ...(payments || []).map(p => time(p.recorded_at)).filter(Boolean)), out = [];
    for (let d = new Date(now), y = d.getUTCFullYear(), m = d.getUTCMonth(); Date.UTC(y, m + 1, 1) > first; m ? m-- : (m = 11, y--)) out.push(y + '-' + String(m + 1).padStart(2, '0'));
    return out;
  }
  function periodStats(input, days, now = Date.now()) {
    const range = periodRange(days, now), {from, end, prevFrom, prevEnd} = range;
    const pay = unique(input.payments).map(p => ({t: time(p.recorded_at), amount: (Number(p.amount_paid) || 0) / 100}));
    const visits = Object.entries(input.visits || {}).map(([d, n]) => ({t: Date.parse(d + 'T00:00:00Z'), n}));
    const leads = (input.leads || []).map(l => ({t: time(l.created_at)}));
    const accounts = (input.profiles || []).map(p => ({t: time(p.created_at)}));
    const series = (items, f, a, b) => daily(items, a, b, f);
    const sum = a => a.reduce((s, v) => s + v, 0);
    const build = (a, b) => ({
      revenue: series(pay, i => i.amount, a, b), orders: series(pay, () => 1, a, b),
      visits: series(visits, i => i.n, a, b), leads: series(leads, () => 1, a, b), accounts: series(accounts, () => 1, a, b)
    });
    const cur = build(from, end), prev = build(prevFrom, prevEnd);
    const totals = {}, previous = {};
    for (const k of Object.keys(cur)) { totals[k] = sum(cur[k]); previous[k] = sum(prev[k]); }
    totals.conversion = totals.visits ? totals.orders / totals.visits : null;
    previous.conversion = previous.visits ? previous.orders / previous.visits : null;
    totals.aov = totals.orders ? totals.revenue / totals.orders : null;
    previous.aov = previous.orders ? previous.revenue / previous.orders : null;
    return {...range, cur, prev, totals, previous, visitsFrom: input.visitsFrom ? Date.parse(input.visitsFrom + 'T00:00:00Z') : null};
  }

  // Hong Kong purchase, step by step: visits that saw each step and visits that went no further.
  // rows = [{day, step, seen, stopped}] from lib/admin-funnel.js.
  const FUNNEL = [['page', 'Page Hong Kong ou tarifs'], ['activity', 'Question sur l\'activité (retirée)'], ['email', 'Adresse e-mail'], ['country', 'Choix du pays'],
    ['address', 'Adresse du siège'], ['plan', 'Choix de la formule'], ['payment', 'Page de paiement Stripe'], ['paid', 'Paiement réussi']];
  function funnelStats(rows, from, end) {
    const sum = {};
    for (const r of rows || []) {
      const t = Date.parse(r.day + 'T00:00:00Z');
      if (t < from || t >= end) continue;
      const s = sum[r.step] || (sum[r.step] = {seen: 0, stopped: 0});
      s.seen += r.seen; s.stopped += r.stopped;
    }
    const steps = FUNNEL.filter(([key]) => key !== 'activity' || sum.activity).map(([key, label]) => {
      const {seen, stopped} = sum[key] || {seen: 0, stopped: 0};
      return {key, label, seen, stopped: key === 'paid' ? 0 : stopped, rate: key !== 'paid' && seen ? stopped / seen : null};
    });
    // The screen that loses the most visitors once the form is started; too few visits say nothing.
    const worst = steps.filter(s => s.key !== 'page' && s.seen >= 20 && s.stopped).sort((a, b) => b.rate - a.rate)[0];
    return {steps, other: sum.other?.stopped || 0, worst: worst ? worst.key : null};
  }

  function change(cur, prev) {
    if (cur === null || prev === null || prev === undefined) return null;
    if (!prev) return cur ? null : 0;
    return (cur - prev) / prev;
  }

  // Visits and paid orders per country (ISO code) over [from, end).
  function countryStats(visitCountries, payments, from, end) {
    const rows = new Map();
    const row = code => { if (!rows.has(code)) rows.set(code, {code, visits: 0, orders: 0, revenue: 0}); return rows.get(code); };
    for (const [day, list] of Object.entries(visitCountries || {})) {
      const t = Date.parse(day + 'T00:00:00Z');
      if (t < from || t >= end) continue;
      for (const [code, n] of Object.entries(list)) row(code).visits += n;
    }
    for (const p of unique(payments)) {
      const t = time(p.recorded_at);
      if (!p.country || t === null || t < from || t >= end) continue;
      const r = row(p.country); r.orders++; r.revenue += (Number(p.amount_paid) || 0) / 100;
    }
    return [...rows.values()].sort((a, b) => b.visits - a.visits || b.orders - a.orders);
  }

  // What came in over [from, end): HK formations and renewals (Stripe payments), China and visa requests (contact form).
  function serviceStats(payments, enquiries, from, end) {
    const inRange = t => t !== null && t >= from && t < end;
    const pays = unique(payments).filter(p => inRange(time(p.recorded_at)));
    const reqs = (enquiries || []).filter(q => inRange(time(q.created_at)));
    const sum = list => list.reduce((s, p) => s + (Number(p.amount_paid) || 0) / 100, 0);
    const renewals = pays.filter(p => p.plan === 'renewal'), formations = pays.filter(p => p.plan !== 'renewal');
    return {
      hong_kong: {count: formations.length, revenue: sum(formations), requests: reqs.filter(q => q.service === 'hong_kong').length},
      renewal: {count: renewals.length, revenue: sum(renewals)},
      china: {count: reqs.filter(q => q.service === 'china').length},
      china_visa: {count: reqs.filter(q => q.service === 'china_visa').length},
      whatsapp: {count: reqs.filter(q => q.topic === 'WhatsApp').length}
    };
  }

  function matches(c, q) {
    if (!q) return true;
    const hay = [c.name, c.email, c.company, c.phone, c.country, c.dossier?.company_name_2, c.dossier?.company_name_3, c.assigned].join(' ').toLowerCase();
    return q.toLowerCase().split(/\s+/).filter(Boolean).every(w => hay.includes(w));
  }

  const api = {GUIDE, queueOf, locale: 'fr-FR', SALES, salesStage, dealValue, salesClients, nextTask, CREATION_DOCS, readyToFile, missingItems, activeAffiliates, funnelStats, serviceStats, countryStats, DAY, STAGES, STAGE_INDEX, ACTIVE, SERVICES, DOC_LABELS, norm, time, isoDay, buildClients, timeline, isDraft, addMonths, renewalStatus, renewalEmail, renewalEmails, creationStatus, clientLang, renewalRow, pipelineItems, periodRange, monthList, lastPayment, byPayment, todos, followupTodo, oldLead, periodStats, bucket, change, money, planLabel, referralService, stageLabel, matches, normalizeStage, startOfDay};
  root.LuminosAdminModel = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
