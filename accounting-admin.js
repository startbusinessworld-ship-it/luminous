// Amounts stay in their original currencies. A draft never appears on the client dashboard.
(() => {
  'use strict';
  const {lang, locale} = window.LuminosI18n;
  const t = (fr, en, zh) => lang === 'zh' ? zh : lang === 'en' ? en : fr;
  const title = t('Comptabilité', 'Accounting', '会计账务');
  const categories = {
    income: t('Recettes', 'Income', '收入'),
    purchase: t('Achats', 'Purchases', '采购'),
    expense: t('Autres dépenses', 'Other expenses', '其他支出')
  };
  const documents = {
    bank: t('Relevés bancaires', 'Bank statements', '银行对账单'),
    purchase: t('Factures d’achat', 'Purchase invoices', '采购发票'),
    sale: t('Factures de vente', 'Sales invoices', '销售发票')
  };
  const statuses = {
    submitted: [t('À vérifier', 'To review', '待审核'), 'blue'],
    requested: [t('Pièces demandées', 'Files requested', '已要求补件'), 'amber'],
    collecting: [t('Collecte en cours', 'Collecting files', '收集中'), ''],
    published: [t('Publié', 'Published', '已发布'), 'green']
  };
  const fields = {
    date: t('Date', 'Date', '日期'), kind: t('Nature', 'Type', '类型'),
    category: t('Catégorie', 'Category', '类别'), description: t('Libellé', 'Description', '说明'),
    currency: t('Devise', 'Currency', '币种'), amount: t('Montant', 'Amount', '金额'),
    file: t('Justificatif', 'Source document', '凭证'), month: t('Mois', 'Month', '月份')
  };
  const loading = t('Chargement…', 'Loading…', '加载中…');
  const reload = t('Actualiser', 'Refresh', '刷新');
  const conflict = t('Le dossier a changé. Actualisez avant de réessayer.', 'This file changed. Refresh before retrying.', '资料已更改，请刷新后重试。');
  const invalid = t('Vérifiez les champs et les pièces de ce mois.', 'Check this month’s fields and documents.', '请检查本月的字段和文件。');
  const retry = t('Opération impossible. Vérifiez votre connexion et réessayez.', 'Action failed. Check your connection and retry.', '操作失败，请检查网络后重试。');
  const fmtMonth = value => new Date(value + '-01T00:00Z').toLocaleDateString(locale, {year:'numeric',month:'long',timeZone:'UTC'});
  const fmtDate = value => new Date(value + 'T00:00Z').toLocaleDateString(locale, {day:'numeric',month:'short',timeZone:'UTC'});
  const number = value => Number(value).toLocaleString(locale, {minimumFractionDigits:2,maximumFractionDigits:2});
  const monthEnd = month => new Date(Date.UTC(Number(month.slice(0,4)), Number(month.slice(5)), 0)).toISOString().slice(0,10);
  const current = () => new Intl.DateTimeFormat('sv-SE',{year:'numeric',month:'2-digit',timeZone:'Asia/Hong_Kong'}).format(new Date());
  const badge = status => `<span class="badge ${statuses[status][1]}"><span class="dot"></span>${statuses[status][0]}</span>`;
  const options = (pairs, selected) => pairs.map(([key,label]) => `<option value="${key}"${key === selected ? ' selected' : ''}>${label}</option>`).join('');
  const opt = label => `<option value="">${label}</option>`;
  const route = (id, month) => `#/comptabilite/${encodeURIComponent(id)}/${month}`;

  // Never export formulas supplied through names, memo fields or document names.
  function cell(value) {
    let s = String(value ?? '').replace(/[\x00-\x1f]/g, ' ');
    if (/^\s*[=+\-@＝＋－＠]/u.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  }
  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }

  // Keep list filters when returning from a detail page, only in memory.
  let filters = {q:'', period:'', status:''};
  window.LuminosAccountingAdmin = async function (root, {path, profiles, esc, toast, dialog, showLogin}) {
    const $ = sel => root.querySelector(sel);
    const who = new Map((profiles || []).map(p => [p.id, p]));
    const name = d => d.company_name || who.get(d.user_id)?.full_name || t('Sans nom', 'Unnamed', '未命名');
    const email = d => who.get(d.user_id)?.email || '';
    const [id, period] = path;
    let api, index, dossier, state, modal;
    const message = e => e.code === 'conflict' ? conflict : e.code === 'invalid' ? invalid : retry;
    const verifyOriginals = t(
      'Ces propositions peuvent être modifiées côté client. Vérifiez les montants et les dates sur les originaux avant de les enregistrer.',
      'Clients can change these suggestions. Verify dates and amounts against the original documents before saving.',
      '客户可以修改这些建议。请在保存前核对原始凭证上的日期和金额。');
    const dateMissing = t('Date à renseigner','Date required','请填写日期');
    const duplicateRisk = t('Doublon possible','Possible duplicate','可能重复');
    const draftSaved = t('Brouillon enregistré','Draft saved','草稿已保存');
    const direction = r => r.kind === 'income' ? 1 : -1;
    const fingerprint = r => [r.date, r.currency, direction(r) * Math.round(Number(r.amount) * 100)].join('/');
    const validDate = date => /^\d{4}-\d\d-\d\d$/.test(date) && date.startsWith(state.month + '-') &&
      Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10) === date;
    const totalsHTML = totals => totals.map(row => `<div class="bk-totals">${Object.entries(categories).map(([k,l]) =>
      `<div><div class="small muted">${l}</div><b>${number(row[k])} ${esc(row.currency)}</b></div>`).join('')}</div>`).join('');

    function error(e) {
      if (!root.isConnected) return;
      if (e.code === 'unauthorized') {
        modal?.close();
        filters = {q:'', period:'', status:''};
        root.replaceChildren();
        showLogin();
      } else toast(message(e), true);
    }
    function openDialog(params) {
      const close = () => active.close();
      const active = dialog({...params, body: `<div data-no-i18n class="bk-dialog">${params.body}</div>`, onClose() {
        window.removeEventListener('hashchange', close);
        params.onClose?.();
      }});
      active.el.classList.add('bk-overlay');
      window.addEventListener('hashchange', close);
      modal = active;
      return active;
    }
    function load() {
      return window.LuminosAccountingAdmin(root, {path, profiles, esc, toast, dialog, showLogin});
    }
    root.innerHTML = `<div class="loading" role="status">${loading}</div>`;
    try {
      api = window.LuminosBooks.admin();
      index = await api.index();
      if (!root.isConnected) return;
      if (!id) return queue();
      dossier = index.dossiers.find(d => d.id === id);
      if (!dossier) {
        root.innerHTML = `<div class="card empty"><a href="#/comptabilite">← ${title}</a></div>`;
        return;
      }
      const months = monthsOfDossier();
      const month = /^20\d\d-(0[1-9]|1[0-2])$/.test(period) && period <= current() ? period :
        (months.find(m => m.status === 'submitted') || months[0])?.month || current();
      state = await api.get(id, month);
      if (root.isConnected) detail();
    } catch (e) {
      if (!root.isConnected) return;
      if (e.code === 'unauthorized') return error(e);
      root.innerHTML = `<div class="card empty" role="alert">${message(e)} <button class="btn sm">${reload}</button></div>`;
      $('button').onclick = load;
    }

    function monthsOfDossier() {
      return index.months.filter(m => m.dossierId === id).sort((a,b) => b.month.localeCompare(a.month));
    }

    function queue() {
      const all = t('Tous les statuts', 'All statuses', '全部状态');
      const search = t('Société ou e-mail', 'Company or email', '公司或邮箱');
      const docs = t('Pièces reçues', 'Files received', '已收到文件');
      const byId = new Map(index.dossiers.map(d => [d.id,d]));
      const priority = Object.keys(statuses);
      const labels = [t('Société','Company','公司'),fields.month,docs,t('Statut','Status','状态')];
      root.innerHTML = `<div class="ph"><div><h1>${title}</h1><p>${t(
        'Choisissez un mois pour repérer les sociétés sans dépôt.',
        'Choose a month to see companies with no uploads.',
        '选择月份可查看未上传文件的公司。')}</p></div><button class="btn" id="bk-refresh">${reload}</button></div>
        <section class="card">
          <div class="bd"><div class="row bk-filter">
            <input class="input" type="search" id="bk-q" value="${esc(filters.q)}" placeholder="${search}" aria-label="${search}">
            <label class="row">${fields.month}<input id="bk-period" class="input" type="month" min="2000-01" max="${current()}" value="${filters.period}"></label>
            <button class="btn" id="bk-clear">${t('Tous les mois','All months','全部月份')}</button>
          </div><div class="chips" id="bk-states"></div></div>
          <div id="bk-queue"></div>
        </section>`;
      $('#bk-refresh').onclick = load;
      $('#bk-q').oninput = e => { filters.q = e.target.value; list(); };
      $('#bk-period').onchange = e => {
        if (!e.target.reportValidity()) return;
        filters.period = e.target.value; list();
      };
      $('#bk-clear').onclick = () => { filters.period = $('#bk-period').value = ''; list(); };
      $('#bk-states').onclick = e => {
        const b = e.target.closest('button');
        if (b) { filters.status = b.value; list(); }
      };
      list();
      function list() {
        const {q,period,status} = filters;
        const rows = index.months.filter(m => byId.has(m.dossierId) && (!period || m.month === period));
        if (period) {
          const active = new Set(rows.map(m => m.dossierId));
          for (const d of byId.values()) {
            if (!active.has(d.id) && (!d.order_date || d.order_date.slice(0,7) <= period)) {
              rows.push({dossierId:d.id,month:period,status:'collecting',counts:{}});
            }
          }
        }
        const rank = m => priority.indexOf(m.status);
        const matched = rows.filter(m => {
          const d = byId.get(m.dossierId);
          return (name(d) + ' ' + email(d)).toLowerCase().includes(q.toLowerCase().trim());
        }).sort((a,b) => rank(a) - rank(b) || b.month.localeCompare(a.month));
        $('#bk-clear').disabled = !period;
        $('#bk-states').innerHTML = ['',...priority].map(key =>
          `<button type="button" class="chip" aria-pressed="${key === status}" value="${key}">${key ? statuses[key][0] : all}<span class="n">${key ? matched.filter(m => m.status === key).length : matched.length}</span></button>`).join('');
        const body = matched.filter(m => !status || m.status === status).map(m => {
          const d = byId.get(m.dossierId);
          const files = Object.keys(documents).map(k => `<span>${documents[k]} <b>${m.counts[k] || 0}</b></span>`).join('');
          return `<a class="bk-queue-row" href="${route(d.id,m.month)}"><div><strong>${esc(name(d))}</strong><div class="small muted">${esc(email(d))}</div></div>
            <span>${fmtMonth(m.month)}</span><div class="bk-counts">${files}</div><div>${badge(m.status)}</div><span aria-hidden="true">›</span></a>`;
        }).join('');
        $('#bk-queue').innerHTML = body ? `<div class="bk-queue-row bk-th">${labels.map(l => `<span>${l}</span>`).join('')}</div>${body}` :
          `<div class="empty">${t('Aucun dossier pour cette sélection.','No records match these filters.','没有符合条件的记录。')}</div>`;
      }
    }

    function suggestions(editing) {
      const {estimate,files,entries} = state;
      if (!estimate || state.status === 'published' || !files.length) return {html:'',warning:''};
      // Source line IDs survive an accountant changing the date, amount, description or category.
      const taken = new Set(entries.map(r => r.suggestionId).filter(Boolean));
      const proposed = new Set(estimate.entries.map(r => r.suggestionId));
      // A later invoice may now match a statement row already booked before a request for more files.
      const priorSources = new Set(entries.filter(r => !proposed.has(r.suggestionId)).map(r => r.fileId));
      const positions = new Map(files.map((f,i) => [f.id,i]));
      const pending = estimate.entries.filter(r => !taken.has(r.suggestionId));
      const occurrences = new Map();
      for (const r of [...entries,...pending]) {
        const key = fingerprint(r);
        occurrences.set(key,(occurrences.get(key) || 0)+1);
      }
      const rows = pending.map(r => {
        const warnings = [];
        if (!validDate(r.date)) warnings.push(dateMissing);
        if (!r.category?.trim() || !r.description?.trim()) warnings.push(t('À compléter','Incomplete','信息不全'));
        if (occurrences.get(fingerprint(r)) > 1 || priorSources.has(r.fileId) || priorSources.has(r.matchedFileId)) warnings.push(duplicateRisk);
        return {r,warnings};
      });
      const notes = [
        [rows.length,t('À examiner','For review','待检查')],
        [estimate.matched,t('Rapprochements','Matches','已匹配')],
        [estimate.unresolved,t('À clarifier','Unresolved','待核实')],
        [estimate.excluded,t('Éléments exclus','Excluded','已排除')]
      ].map(([n,label]) => `<span>${label} <b>${Number(n) || 0}</b></span>`).join('');
      const shown = rows.length || estimate.unresolved || estimate.excluded;
      const check = t('Vérifier','Review','检查');
      const doc = fileId => {
        const n = positions.get(fileId);
        return n === undefined ? '' : `<button class="bk-link" data-bk-view="${n}">${esc(files[n].name)}</button>`;
      };
      const selectors = editing && rows.some(x => !x.warnings.length);
      const html = `<section class="card bk-estimate">
        <div class="hd"><h2>${t('Propositions du scan','Scan suggestions','扫描建议')}</h2><div class="bk-counts">${notes}</div></div>
        <div class="bd">
          <div class="small">${verifyOriginals}</div>
          ${totalsHTML(estimate.totals)}
          ${estimate.unresolved || estimate.excluded ? `<p class="bk-alert">${t('Vérifiez les éléments manquants sur les pièces et saisissez les opérations absentes à la main.',
            'Check the documents for missing items and add any omitted entries manually.', '请核对原始凭证并手动补充遗漏的记录。')}</p>` : ''}
          ${rows.length ? `<details class="bk-list" open>
            <summary>${t('Propositions non reprises','Suggestions not yet used','未采纳的建议')} · ${rows.length}</summary>
            ${selectors ? `<div class="row bk-select"><label><input type="checkbox" id="bk-all"> ${t('Sélectionner les lignes sans alerte','Select entries without alerts','选择无警告的记录')}</label>
              <button class="btn sm" id="bk-take" disabled>${t('Ajouter au brouillon','Add to draft','加入草稿')} <span>0</span></button></div>` : ''}
            <div class="bk-scroll">${rows.map(({r,warnings},i) => `<div class="bk-proposal">
              <div>${editing && !warnings.length ? `<input type="checkbox" data-bk-select="${i}" aria-label="${esc(r.description)}">` : ''}</div>
              <div>
                <b>${validDate(r.date) ? fmtDate(r.date) + ' · ' : ''}${esc(r.description)}</b>
                <div class="small muted">${categories[r.kind]} · ${esc(r.category)}</div>
                <div class="small">${doc(r.fileId)}${r.matchedFileId ? ' + ' + doc(r.matchedFileId) : ''}</div>
                ${warnings.length ? `<div class="bk-alert">${warnings.join(' · ')}</div>` : ''}
              </div>
              <b class="bk-money">${direction(r) > 0 ? '+' : '−'}${number(r.amount)} ${esc(r.currency)}</b>
              ${editing ? `<button class="btn sm" data-bk-review="${i}">${check}</button>` : ''}
            </div>`).join('')}</div>
          </details>` : ''}
        </div></section>`;
      const warning = shown ? `<div class="banner">
        <div class="bk-counts">${notes}</div>
        <label><input name="verifyScan" type="checkbox" required> ${t(
          'J’ai vérifié les originaux et les éléments non repris. Je confirme que seules les écritures du brouillon doivent être publiées.',
          'I checked the originals and the omitted items. Only draft entries should be published.',
          '我已核对原件和未采纳的项目，确认只发布草稿中的记录。')}</label></div>` : '';
      function bind() {
        if (!editing || !rows.length) return;
        const panel = $('.bk-list');
        panel.onclick = e => {
          const b = e.target.closest('[data-bk-review]');
          if (b) edit(-1,null,rows[Number(b.dataset.bkReview)]);
        };
        if (!selectors) return;
        const boxes = [...panel.querySelectorAll('[data-bk-select]')];
        const all = $('#bk-all'), add = $('#bk-take');
        const picked = () => boxes.filter(b => b.checked).map(b => rows[Number(b.dataset.bkSelect)].r);
        panel.onchange = e => {
          if (e.target === all) boxes.forEach(b => { b.checked = all.checked; });
          const count = picked().length;
          all.checked = count === boxes.length;
          all.indeterminate = count > 0 && count < boxes.length;
          add.disabled = !count;
          add.querySelector('span').textContent = count;
        };
        add.onclick = () => {
          const chosen = picked();
          if (!chosen.length) return;
          if (entries.length+chosen.length > 5000) return toast(t('Maximum de 5 000 écritures par mois.', 'Maximum 5,000 entries per month.', '每月最多 5,000 条记录。'),true);
          const next = chosen.map(({date,kind,category,description,currency,amount,fileId,suggestionId}) =>
            ({date,kind,category,description,currency,amount:String(amount),fileId,suggestionId}));
          openDialog({
            title:t('Ajouter au brouillon','Add to draft','加入草稿')+' · '+next.length,
            ok:t('Enregistrer','Save','保存'),
            body:`<b>${esc(name(dossier))} · ${fmtMonth(state.month)}</b>
              <div>${verifyOriginals}</div><label><input type="checkbox" required> ${t(
                'J’ai vérifié les lignes sélectionnées et écarté les doublons.',
                'I reviewed the selected entries and ruled out duplicates.',
                '我已核对所选记录并排除重复项。')}</label>`,
            onOk: () => save(() => api.save(state,[...entries,...next]),draftSaved)
          });
        };
      }
      return {html,warning,bind};
    }

    function detail() {
      const {month,status,files,entries,note,noInvoices} = state;
      const published = status === 'published';
      const editing = status === 'submitted' || status === 'requested';
      const request = t('Demander des pièces', 'Request documents', '要求补件');
      const publish = t('Valider et publier', 'Approve and publish', '审核并发布');
      const reopen = t('Rouvrir ce mois', 'Reopen month', '重新打开本月');
      const add = t('Ajouter une écriture', 'Add entry', '新增记录');
      const scan = t('Scanner', 'Scan', '扫描');
      const period = t('Période', 'Period', '期间');
      const exp = t('Exporter en CSV', 'Export CSV', '导出 CSV');
      const review = t('Brouillon privé', 'Private draft', '内部草稿');
      const locked = t('Les écritures sont visibles dans l’espace du client.', 'The client can see these entries.', '客户可以查看这些记录。');
      const collecting = t('Le client prépare encore ses pièces.', 'The client is still uploading documents.', '客户仍在准备文件。');
      const canExport = published || monthsOfDossier().some(m => m.month !== month && m.status === 'published');
      const attached = new Map(files.map(file => [file.id,file]));
      const proposals = suggestions(editing);
      const seen = new Set(entries.map(row => row.fileId));
      const taken = new Set(entries.map(r => r.suggestionId).filter(Boolean));
      for (const r of state.estimate?.entries || []) {
        if (r.matchedFileId && taken.has(r.suggestionId)) seen.add(r.matchedFileId);
      }
      const docs = files.map((f,i) => `<div class="bk-document">
          <div><div class="small muted">${documents[f.kind]}</div>
            <button class="bk-link" data-bk-view="${i}">${esc(f.name)}</button>
            ${f.analysis?.unresolved ? `<div class="bk-alert">${t('À clarifier','Unresolved','待核实')} · ${Number(f.analysis.unresolved)}</div>` : ''}
            ${f.analysis?.excluded ? `<div class="small muted">${t('Éléments exclus','Excluded','已排除')} · ${Number(f.analysis.excluded)}</div>` : ''}
            ${seen.has(f.id) ? `<div class="bk-linked">✓ ${t('Utilisé','Linked','已关联')}</div>` : ''}
          </div>
          <div class="row"><button class="btn sm" data-bk-save="${i}">${t('Télécharger','Download','下载')}</button>
          ${editing ? `<button class="btn sm" data-bk-scan="${i}">${scan}</button>` : ''}</div>
        </div>`).join('');
      const sums = new Map();
      const rows = entries.map((r,i) => {
        if (!sums.has(r.currency)) sums.set(r.currency,{income:0,purchase:0,expense:0});
        sums.get(r.currency)[r.kind] += Math.round(Number(r.amount) * 100);
        return `<div class="bk-entry">
            <div class="bk-when">${fmtDate(r.date)}</div>
            <div><b>${esc(r.description)}</b><div class="muted small">${categories[r.kind]} · ${esc(r.category)}</div>
              <div class="small muted">${esc(attached.get(r.fileId)?.name)}</div></div>
            <strong class="bk-money ${r.kind === 'income' ? 'bk-positive' : ''}">${r.kind === 'income' ? '+' : '−'}${number(r.amount)} ${esc(r.currency)}</strong>
            ${editing ? `<div class="row"><button class="btn sm" data-bk-edit="${i}">${t('Modifier','Edit','编辑')}</button><button class="btn sm" data-bk-remove="${i}" aria-label="${t('Retirer','Remove','移除')} ${esc(r.description)}">×</button></div>` : ''}
          </div>`;
      }).join('');
      const summary = totalsHTML([...sums].map(([currency,v]) => ({
        currency,income:v.income/100,purchase:v.purchase/100,expense:v.expense/100
      })));
      root.innerHTML = `<div class="ph">
          <div><a class="bk-back" href="#/comptabilite">← ${title}</a>
            <h1>${esc(name(dossier))}</h1><p>${esc(email(dossier))}</p></div>
          <div class="row bk-filter"><label class="row">${period}<input class="input" id="bk-period" type="month" min="2000-01" max="${current()}" required value="${month}"></label>
            <button class="btn" id="bk-refresh">${reload}</button>
            <button class="btn" id="bk-export" ${canExport ? '' : 'disabled'}>${exp}</button></div></div>
        <div class="bk-head card">
          <div class="row"><strong>${fmtMonth(month)}</strong>${badge(status)}</div>
          <div class="row">
            ${status === 'submitted' || status === 'collecting' ? `<button id="bk-request" class="btn">${request}</button>` : ''}
            ${status === 'submitted' ? `<button class="btn primary" id="bk-publish">${publish}</button>` : ''}
            ${published ? `<button class="btn" id="bk-reopen">${reopen}</button>` : ''}
          </div>
        </div>
        ${note ? `<div class="banner bk-message"><strong>${t('Demande de pièces', 'Document request', '补件要求')}</strong><div>${esc(note)}</div></div>` : ''}
        ${proposals.html}
        <div class="bk-layout">
          <section class="card">
            <div class="hd"><h2>${t('Justificatifs','Documents','凭证')} <span class="muted">${files.length}</span></h2></div>
            <div class="bd">
              ${noInvoices ? `<div class="banner">${t('Le client déclare ne pas avoir de factures ce mois-ci.', 'The client reports no invoices this month.', '客户声明本月无发票。')}</div>` : ''}
              ${docs || `<div class="empty">${t('Aucune pièce reçue.', 'No files received.', '尚未收到文件。')}</div>`}
            </div>
          </section>
          <section class="card">
            <div class="hd"><h2>${t('Écritures','Entries','账目记录')} <span class="muted">${entries.length}</span></h2>
              ${editing ? `<button class="btn" id="bk-add" ${files.length ? '' : 'disabled'}>+ ${add}</button>` : ''}
            </div>
            <div class="bd">
              <div class="muted small">${published ? locked : editing ? review : collecting}</div>
              ${summary}${rows || `<div class="empty">${t('Aucune écriture pour ce mois.','No entries for this month.','本月暂无记录。')}</div>`}
            </div>
          </section>
        </div>`;
      $('#bk-period').onchange = e => {
        if (e.target.reportValidity()) location.hash = route(id,e.target.value);
      };
      $('#bk-refresh').onclick = load;
      $('#bk-export').onclick = exportPeriod;
      proposals.bind?.();
      if ($('#bk-add')) $('#bk-add').onclick = () => edit();
      if ($('#bk-request')) $('#bk-request').onclick = () => openDialog({
        title: request, ok: t('Envoyer au client','Send to client','发送给客户'),
        body: `<label class="field">${t('Message dans l’espace client','Message in the client dashboard','客户后台消息')}
          <textarea name="reason" class="input" required maxlength="500" placeholder="${t('Précisez les pièces à fournir.','Specify which documents are needed.','请注明所需的文件。')}"></textarea></label>`,
        onOk: f => save(() => api.request(state,f.reason.value.trim()), t('Demande envoyée','Request sent','已发送要求'))
      });
      if ($('#bk-publish')) $('#bk-publish').onclick = () => openDialog({
        title: publish, ok: entries.length ? publish : t('Publier un mois vide','Publish empty month','发布空白月份'),
        body: `<b>${esc(name(dossier))} · ${fmtMonth(month)}</b>${summary}
          <div>${t('Le client verra ces données dès la validation.','The client will see these figures immediately.','客户将立即看到这些数据。')}</div>
          ${proposals.warning}
          ${files.some(f => !seen.has(f.id)) ? `<div class="banner">${t('Certaines pièces ne sont liées à aucune écriture.', 'Some documents are not linked to any entries.', '部分文件尚未关联记录。')}</div>` : ''}
          <label><input type="checkbox" required> ${entries.length ? t(
            'J’ai vérifié les pièces, les devises et les écritures.',
            'I verified the documents, currencies and entries.',
            '我已核对凭证、币种和记录。') : t(
            'J’ai vérifié les pièces et je confirme que ce mois ne comporte aucune écriture.',
            'I verified the documents and confirm this month has no entries.',
            '我已核对凭证，确认本月无记录。')}</label>`,
        onOk: () => save(() => api.publish(state,entries), t('Mois publié','Month published','本月已发布'))
      });
      if ($('#bk-reopen')) $('#bk-reopen').onclick = () => openDialog({
        title: reopen, ok: reopen, danger:true,
        body: `<b>${esc(name(dossier))} · ${fmtMonth(month)}</b><div>${t(
          'Jusqu’à la prochaine publication, le client verra de nouveau l’estimation provisoire à la place des chiffres validés.',
          'The client will see the provisional estimate again in place of the approved figures until you republish.',
          '在您重新发布前，客户将再次看到暂估数据，已确认的数据将暂时隐藏。')}</div>`,
        onOk: () => save(() => api.reopen(state), t('Mois rouvert','Month reopened','本月已重新打开'))
      });
      const bind = (key,fn) => root.querySelectorAll('[data-bk-' + key + ']').forEach(b => {
        b.onclick = () => fn(Number(b.getAttribute('data-bk-' + key)));
      });
      bind('view', i => view(files[i]));
      bind('save', async i => {
        try { download(await api.file(state,files[i].id),files[i].name); } catch (e) { error(e); }
      });
      bind('scan', i => edit(-1,files[i]));
      bind('edit', i => edit(i));
      bind('remove', i => openDialog({
        title: t('Retirer cette écriture ?', 'Remove this entry?', '移除此记录？'),
        ok: t('Retirer','Remove','移除'), danger:true,
        body: `<b>${esc(entries[i].description)}</b>${number(entries[i].amount)} ${esc(entries[i].currency)}`,
        onOk: () => save(() => api.save(state,entries.filter((_,j) => i !== j)),t('Écriture retirée','Entry removed','记录已移除'))
      }));
    }

    async function save(operation, success) {
      // Even if the dialog is dismissed, block another edit until the server responds.
      if (root.inert) throw new Error('busy');
      root.inert = true;
      try {
        const next = await operation();
        if (!root.isConnected) return;
        state = next;
        detail();
        toast(success);
      } catch (e) { error(e); throw e; }
      finally { root.inert = false; }
    }

    async function view(file) {
      let url;
      const d = openDialog({
        title: file.name, wide:true, body:`<div class="bk-preview">${loading}</div>`,
        onClose: () => { if (url) URL.revokeObjectURL(url); }
      });
      const preview = d.el.querySelector('.bk-preview');
      try {
        const blob = await api.file(state,file.id);
        if (!d.el.isConnected) return;
        if (/\.csv$/i.test(file.name)) {
          const pre = document.createElement('pre');
          pre.textContent = await blob.slice(0,65536).text();
          preview.replaceChildren(pre);
          return;
        }
        // Serve only known image types or PDF in the preview. Never embed arbitrary blob HTML.
        const suffix = file.name.split('.').at(-1).toLowerCase();
        const formats = {pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png'};
        if (!Object.hasOwn(formats,suffix)) throw new Error('format');
        url = URL.createObjectURL(blob.slice(0,blob.size,formats[suffix]));
        const el = document.createElement(suffix === 'pdf' ? 'iframe' : 'img');
        el.src = url;
        el.title = file.name;
        preview.replaceChildren(el);
      } catch (e) {
        if (!d.el.isConnected) return;
        d.close(); error(e);
      }
    }

    function edit(i = -1, file, suggested) {
      const {month,files,entries} = state;
      const entry = entries[i] || suggested?.r || {};
      const type = entry.kind || ({purchase:'purchase',sale:'income'})[file?.kind];
      const suggest = new Set(entries.map(r => r.category));
      const currencies = new Set([...entries.map(r => r.currency),'HKD','USD','EUR','CNY','GBP','SGD','AUD','CAD']);
      const datalist = values => [...values].map(s => `<option value="${esc(s)}"></option>`).join('');
      const source = files.map(f => [esc(f.id),esc(f.name)]);
      const duplicate = t('Une écriture de même sens a le même montant, la même date et la même devise. Vérifiez qu’il ne s’agit pas du même paiement avant de confirmer.', 'An entry in the same direction already has this amount, date and currency. Check that these are separate payments before confirming.', '已存在相同类型、金额、日期和币种的记录。请核对是否为不同交易。');
      const d = openDialog({
        title: i === -1 ? t('Nouvelle écriture', 'New entry','新增记录') : t('Modifier l’écriture','Edit entry','编辑记录'),
        ok: t('Enregistrer en brouillon','Save draft','保存草稿'),
        body: `${suggested ? `<div class="small">${verifyOriginals}</div>${suggested.warnings.length ? `<div class="bk-alert">${suggested.warnings.join(' · ')}</div>` : ''}` : ''}
        <fieldset class="bk-form" ${file ? 'disabled' : ''}>
          <div class="bk-group">
            <label class="field">${fields.date}<input class="input" name="date" required type="date" min="${month}-01" max="${monthEnd(month)}" value="${validDate(entry.date) ? esc(entry.date) : ''}"></label>
            <label class="field">${fields.kind}<select class="input" name="kind" required>${opt('—')}${options(Object.entries(categories),type)}</select></label>
          </div>
          <label class="field">${fields.description}<input class="input" required name="description" maxlength="200" value="${esc(entry.description)}"></label>
          <label class="field">${fields.category}<input class="input" required name="category" maxlength="60" list="bk-categories" value="${esc(entry.category)}"></label>
          <datalist id="bk-categories">${datalist(suggest)}</datalist>
          <div class="bk-group">
            <label class="field">${fields.amount}<input class="input" required name="amount" inputmode="decimal" pattern="[0-9]{1,12}(?:[.,][0-9]{1,2})?" value="${esc(entry.amount)}"></label>
            <label class="field">${fields.currency}<input class="input" required name="currency" maxlength="3" pattern="[A-Za-z]{3}" list="bk-currencies" placeholder="HKD" value="${esc(entry.currency)}"></label>
          </div>
          <datalist id="bk-currencies">${datalist(currencies)}</datalist>
          <label class="field">${fields.file}<select class="input" required name="fileId">${opt('—')}${options(source,entry.fileId || file?.id)}</select></label>
          ${suggested ? `<label><input type="checkbox" required> ${t('J’ai vérifié cette opération sur la pièce d’origine.','I checked this entry against the original document.','我已根据原始凭证核对此记录。')}</label>` : ''}
          <label class="banner" hidden><input type="checkbox" name="checkedDuplicate"> ${duplicate}</label>
        </fieldset>
        ${file ? `<div class="bk-scan small muted" role="status">${loading}</div>` : ''}`,
        onOk: f => {
          const row = Object.fromEntries(['date','kind','description','category','amount','currency','fileId'].map(k => [k,f[k].value.trim()]));
          row.currency = row.currency.toUpperCase();
          row.amount = row.amount.replace(',','.');
          if (!row.description || !row.category || !(Number(row.amount) > 0)) {
            toast(invalid,true); throw new Error('invalid');
          }
          if (!f.checkedDuplicate.checked && entries.some((e,j) =>
            i !== j && fingerprint(e) === fingerprint(row))) {
            f.checkedDuplicate.closest('label').hidden = false;
            f.checkedDuplicate.focus();
            throw new Error('duplicate');
          }
          if (entry.suggestionId && entry.fileId === row.fileId) row.suggestionId = entry.suggestionId;
          const next = entries.slice();
          next[i === -1 ? entries.length : i] = row;
          return save(() => api.save(state,next),draftSaved);
        }
      });
      const form = d.el.querySelector('form');
      form.oninput = e => {
        const check = form.elements.checkedDuplicate;
        if (e.target !== check) {
          check.checked = false;
          check.closest('label').hidden = true;
        }
      };
      if (file) scanFile(file,form);
    }

    async function scanFile(file, form) {
      const text = form.querySelector('.bk-scan');
      const send = form.querySelector('[type=submit]');
      send.disabled = true;
      try {
        const blob = await api.file(state,file.id);
        if (!form.isConnected) return;
        const result = await window.LuminosScan.read(blob,file.name, p => {
          text.textContent = `${t('Lecture de la pièce', 'Reading document', '正在读取文件')} · ${Math.round(p*100)}%`;
        });
        if (!form.isConnected) return;
        const f = form.elements;
        if (result.date?.startsWith(state.month + '-')) f.date.value = result.date;
        f.amount.value = result.amount || '';
        f.description.value = (result.description || '').slice(0,200);
        f.currency.value = result.currency || '';
        text.textContent = t(
          'Vérifiez chaque champ. Lecture de la première page ou du début du CSV. La reconnaissance des images est optimisée pour l’anglais.',
          'Verify each field. Only the first page or the start of the CSV is read. Image recognition is optimised for English.',
          '请核对所有字段。仅读取第一页或 CSV 开头，图片识别针对英文进行了优化。');
        if (result.text) {
          const details = document.createElement('details');
          const summary = document.createElement('summary');
          const pre = document.createElement('pre');
          summary.textContent = t('Voir le texte lu','Review extracted text','查看识别文字');
          pre.textContent = result.text;
          details.append(summary,pre);
          text.append(details);
        }
      } catch (e) {
        if (!form.isConnected) return;
        if (e.code === 'unauthorized') return error(e);
        text.textContent = t('Lecture impossible. Saisissez les données manuellement.','Cannot read this document. Enter the details manually.','无法读取此文件。请手动填写。');
      } finally {
        form.querySelector('fieldset').disabled = false;
        send.disabled = false;
      }
    }

    function exportPeriod() {
      const latest = state.status === 'published' ? state.month : monthsOfDossier().find(m => m.status === 'published')?.month;
      const start = t('Du mois de', 'From', '开始月份');
      const end = t('Au mois de', 'Until', '结束月份');
      const input = key => `<input type="month" min="2000-01" required class="input" name="${key}" value="${latest}" max="${current()}">`;
      const d = openDialog({
        title: t('Exporter les écritures', 'Export entries','导出记录'), ok:t('Télécharger le CSV','Download CSV','下载 CSV'),
        body: `<b>${esc(name(dossier))}</b>
          <div>${t('Seuls les mois publiés seront exportés. Les en-têtes sont en anglais.', 'Only published months are included. Column headings are in English.', '仅导出已发布的月份。列标题为英文。')}</div>
          <div class="bk-group"><label class="field">${start}${input('first')}</label><label class="field">${end}${input('last')}</label></div>
          <div class="small muted" id="bk-range" role="status"></div>`,
        onOk: async f => {
          const first = f.first.value, last = f.last.value;
          const ms = selected();
          if (!ms.length) throw new Error('empty');
          const csv = [['Company','Period','Date','Type','Category','Description','Currency','Amount','Source file','Source ID'].map(cell).join(',')];
          try {
            for (const m of ms) {
              if (!d.el.isConnected) return;
              const detail = await api.get(id,m.month);
              if (detail.status !== 'published' || detail.dossierId !== id || detail.month !== m.month) {
                throw Object.assign(new Error('conflict'),{code:'conflict'});
              }
              const files = new Map(detail.files.map(f => [f.id,f.name]));
              for (const row of [...detail.entries].sort((a,b) => a.date.localeCompare(b.date))) {
                csv.push([name(dossier),m.month,row.date,row.kind,row.category,row.description,row.currency,
                  row.amount,files.get(row.fileId),row.fileId].map(cell).join(','));
              }
            }
            if (!d.el.isConnected) return;
            if (csv.length === 1) { toast(t('Aucune écriture à exporter.','No entries to export.','无可导出记录。'),true); return; }
            const blob = new Blob(['\ufeff',csv.join('\r\n')], {type:'text/csv;charset=utf-8'});
            download(blob, `Luminos-${id.slice(0,8)}-${first}-${last}.csv`);
          } catch (e) { error(e); throw e; }
        }
      });
      const f = d.el.querySelector('form').elements;
      function selected() {
        const published = monthsOfDossier().filter(m => m.status === 'published' && m.month !== state.month);
        if (state.status === 'published') published.push(state);
        return published.filter(m => m.month >= f.first.value && m.month <= f.last.value).sort((a,b) => a.month.localeCompare(b.month));
      }
      function preview() {
        const months = selected();
        d.el.querySelector('#bk-range').textContent = months.length ? months.map(m => fmtMonth(m.month)).join(' · ') :
          t('Aucun mois publié sur cette période.','No months published in this range.','此期间无已发布的月份。');
        d.el.querySelector('[type=submit]').disabled = !months.length;
      }
      f.first.onchange = f.last.onchange = preview;
      preview();
    }
  };
})();
