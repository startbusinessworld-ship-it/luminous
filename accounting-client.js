// Client accounting panel. Financial data stays in memory and is reloaded on each visit.
(() => {
  'use strict';
  const root = document.getElementById('panel-accounting');
  const languages = ['en', 'fr', 'es', 'zh'];
  const copy = {
    title: ['Accounting', 'Comptabilité', 'Contabilidad', '财务管理'],
    company: ['Company', 'Société', 'Empresa', '公司'],
    year: ['Year', 'Année', 'Año', '年份'],
    noCompany: ['Your accounting space will open when you have a company file.', 'Votre espace comptable sera disponible dès la création de votre dossier.', 'Tu espacio contable estará disponible cuando tengas un expediente de empresa.', '创建公司档案后即可使用财务功能。'],
    collecting: ['Collecting documents', 'À compléter', 'Pendiente de documentos', '待提交'],
    submitted: ['Under review', 'En cours de traitement', 'En revisión', '审核中'],
    requested: ['Action needed', 'Pièces demandées', 'Faltan documentos', '待补充材料'],
    published: ['Reviewed', 'Validé', 'Validado', '已审核'],
    empty: ['No documents', 'Aucune pièce', 'Sin documentos', '暂无文件'],
    docs: ['Monthly documents', 'Justificatifs du mois', 'Documentos del mes', '月度凭证'],
    team: ['Message from Luminos', 'Message de Luminos', 'Mensaje de Luminos', 'Luminos 留言'],
    instructions: ['Add statements for all your accounts and the invoices for this month.', 'Ajoutez les relevés de tous vos comptes et les factures de ce mois.', 'Sube los extractos de todas tus cuentas y las facturas del mes.', '请上传本月所有账户的对账单和发票。'],
    submittedHint: ['Luminos is reviewing your documents.', 'Luminos vérifie vos justificatifs.', 'Luminos está revisando tus documentos.', 'Luminos 正在审核文件。'],
    bank: ['Bank statements', 'Relevés bancaires', 'Extractos bancarios', '银行对账单'],
    purchase: ['Purchase invoices', 'Factures d’achat', 'Facturas de compra', '采购发票'],
    sale: ['Sales invoices', 'Factures de vente', 'Facturas de venta', '销售发票'],
    add: ['Add files', 'Ajouter', 'Añadir', '添加文件'],
    remove: ['Remove', 'Retirer', 'Quitar', '移除'],
    confirm: ['Remove this document?', 'Retirer ce justificatif ?', '¿Quitar este documento?', '确定移除此文件？'],
    download: ['Download', 'Télécharger', 'Descargar', '下载'],
    filesHint: ['PDF, JPG, PNG, CSV · 15 MB per file · Up to 100 files per month', 'PDF, JPG, PNG, CSV · 15 Mo par fichier · 100 fichiers par mois maximum', 'PDF, JPG, PNG, CSV · 15 MB por archivo · Hasta 100 archivos al mes', 'PDF、JPG、PNG、CSV · 每个文件上限 15 MB · 每月最多 100 个文件'],
    none: ['I have no purchase or sales invoices for this month.', 'Je n’ai aucune facture d’achat ou de vente ce mois-ci.', 'No tengo facturas de compra ni de venta este mes.', '我本月没有采购或销售发票。'],
    missingBank: ['Add a bank statement to continue.', 'Ajoutez un relevé bancaire pour continuer.', 'Añade un extracto bancario para continuar.', '请先添加银行对账单。'],
    missingBill: ['Add invoices or confirm you have none.', 'Ajoutez vos factures ou confirmez que vous n’en avez pas.', 'Añade tus facturas o confirma que no tienes ninguna.', '请上传发票或确认当月没有发票。'],
    ready: ['Check that all files are here. After submission, only Luminos can reopen the month.', 'Vérifiez vos pièces. Après envoi, seule l’équipe Luminos pourra rouvrir le mois.', 'Verifica tus documentos. Tras el envío, solo Luminos podrá reabrir el mes.', '请核对文件。提交后，只有 Luminos 可以重新开放本月。'],
    submit: ['Send to Luminos', 'Transmettre à Luminos', 'Enviar a Luminos', '提交至 Luminos'],
    resubmit: ['Send updates', 'Renvoyer les pièces', 'Volver a enviar', '重新提交'],
    overview: ['Monthly overview', 'Bilan du mois', 'Resumen del mes', '月度概览'],
    income: ['Income', 'Revenus', 'Ingresos', '收入'],
    purchases: ['Purchases', 'Achats', 'Compras', '采购'],
    expense: ['Other expenses', 'Autres dépenses', 'Otros gastos', '其他支出'],
    net: ['Income less expenses', 'Revenus après dépenses', 'Ingresos menos gastos', '收支差额'],
    total: ['Total spending', 'Dépenses totales', 'Gasto total', '总支出'],
    trend: ['Last six months', 'Six derniers mois', 'Últimos seis meses', '过去六个月'],
    breakdown: ['Spending by category', 'Dépenses par catégorie', 'Gastos por categoría', '分类支出'],
    byDescription: ['Spending by description', 'Dépenses par libellé', 'Gastos por concepto', '按说明分组的支出'],
    unsorted: ['Other', 'Autres', 'Otros', '其他'],
    noCosts: ['No spending in this currency.', 'Aucune dépense dans cette devise.', 'Sin gastos en esta moneda.', '此币种暂无支出。'],
    unpublished: ['Only reviewed months are shown.', 'Seuls les mois validés sont affichés.', 'Solo se muestran meses validados.', '仅显示已审核月份。'],
    soon: ['Add a statement or an invoice to see an estimate of your income and spending.', 'Ajoutez un relevé ou une facture pour obtenir une estimation de vos revenus et dépenses.', 'Añade un extracto o una factura para ver una estimación de tus ingresos y gastos.', '添加对账单或发票，即可查看预计收支。'],
    legacy: ['Luminos will publish the figures after review.', 'Luminos publiera les chiffres après vérification.', 'Luminos publicará las cifras tras la revisión.', 'Luminos 将在审核后发布数据。'],
    estimate: ['Automatic estimate', 'Estimation automatique', 'Estimación automática', '自动估算'],
    verify: ['Needs review', 'À vérifier', 'Por revisar', '待核对'],
    provisional: ['These figures are provisional. Luminos will check them against your documents.', 'Ces chiffres sont provisoires. Luminos les vérifiera à partir de vos justificatifs.', 'Estas cifras son provisionales. Luminos las comprobará con tus documentos.', '以下为初步数据，Luminos 将根据凭证进行核对。'],
    estimatedRows: ['Estimated transactions', 'Opérations estimées', 'Operaciones estimadas', '预估交易明细'],
    scanning: ['Reading documents', 'Lecture des pièces', 'Lectura de documentos', '正在读取文件'],
    estimatedBars: ['Striped bars show estimates.', 'Les barres rayées indiquent les estimations.', 'Las barras rayadas muestran estimaciones.', '条纹柱表示估算值。'],
    recognised: ['Lines detected', 'Lignes détectées', 'Líneas detectadas', '已识别记录'],
    matched: ['Matches counted once', 'Rapprochements sans double comptage', 'Coincidencias contadas una sola vez', '已匹配，仅计一次'],
    matchedRow: ['Invoice matched to statement', 'Facture rapprochée du relevé', 'Factura conciliada con el extracto', '发票已与对账单匹配'],
    unresolved: ['Items to check', 'Éléments à vérifier', 'Elementos por revisar', '待核对项目'],
    excluded: ['Excluded lines', 'Lignes exclues', 'Líneas excluidas', '已排除记录'],
    unreadable: ['Check the amount, currency and legibility of this document.', 'Vérifiez le montant, la devise et la lisibilité de ce document.', 'Comprueba el importe, la moneda y la legibilidad del documento.', '请核对金额、币种和文件清晰度。'],
    noEstimate: ['No amounts could be included in this estimate yet. Check the documents below.', 'Aucun montant exploitable pour le moment. Vérifiez les pièces ci-dessous.', 'Aún no hay importes que incluir en la estimación. Revisa los documentos a continuación.', '暂无可计入的金额，请检查下方文件。'],
    noDate: ['Date to check', 'Date à vérifier', 'Revisar fecha', '日期待核对'],
    noEntries: ['No transactions recorded this month.', 'Aucune opération enregistrée ce mois-ci.', 'Sin operaciones registradas este mes.', '本月无交易记录。'],
    transactions: ['Transactions', 'Opérations', 'Operaciones', '交易明细'],
    search: ['Search transactions', 'Rechercher une opération', 'Buscar una operación', '搜索交易'],
    all: ['All types', 'Tous les types', 'Todos los tipos', '所有类型'],
    date: ['Date', 'Date', 'Fecha', '日期'],
    description: ['Description', 'Libellé', 'Concepto', '说明'],
    category: ['Category', 'Catégorie', 'Categoría', '分类'],
    amount: ['Amount', 'Montant', 'Importe', '金额'],
    currency: ['Currency', 'Devise', 'Moneda', '币种'],
    notFound: ['No matching transactions.', 'Aucune opération correspondante.', 'No hay resultados.', '未找到匹配的交易。'],
    more: ['Show more', 'Voir plus', 'Ver más', '显示更多'],
    refresh: ['Refresh', 'Actualiser', 'Actualizar', '刷新'],
    loading: ['Loading…', 'Chargement…', 'Cargando…', '正在加载…'],
    invalid_file: ['Check the file format and size.', 'Vérifiez le format et la taille du fichier.', 'Verifica el formato y el tamaño del archivo.', '请检查文件格式和大小。'],
    in_use: ['Luminos has already linked this file to a transaction. It cannot be removed.', 'Luminos a déjà associé ce fichier à une opération. Il ne peut plus être retiré.', 'Luminos ya ha vinculado este documento a una operación. No se puede eliminar.', 'Luminos 已将此文件关联到交易，无法移除。'],
    limit: ['Upload limit reached. Check your files and try again later.', 'Limite de dépôt atteinte. Vérifiez vos pièces et réessayez plus tard.', 'Límite de archivos alcanzado. Revisa tus documentos e inténtalo más tarde.', '已达上传上限，请检查文件后稍后再试。'],
    duplicate: ['This document is already on file.', 'Ce document a déjà été déposé.', 'Ya se ha subido este documento.', '此文件已上传。'],
    conflict: ['This month has changed. Refresh before continuing.', 'Le dossier a changé. Actualisez avant de continuer.', 'Este mes ha cambiado. Actualiza para continuar.', '数据有更新，请刷新后继续。'],
    unauthorized: ['Please sign in again.', 'Veuillez vous reconnecter.', 'Vuelve a iniciar sesión.', '请重新登录。'],
    unavailable: ['Accounting temporarily unavailable. Please try again later.', 'Comptabilité momentanément indisponible. Réessayez plus tard.', 'Contabilidad no disponible. Inténtalo más tarde.', '财务功能暂时无法使用，请稍后重试。'],
    error: ['Operation failed. Check the files and try again.', 'Échec de l’opération. Vérifiez les fichiers et réessayez.', 'No se pudo completar la operación. Revisa los archivos e inténtalo de nuevo.', '操作失败，请检查文件后重试。']
  };
  const icons = {
    bank: '<path d="M2 9h20L12 3 2 9zm2 3v6m5-6v6m6-6v6m5-6v6M2 21h20"/>',
    purchase: '<path d="M3 5h3l2 11h12l2-8H7m3 12h.5m7.5 0h.5"/>',
    sale: '<path d="M5 3h14v18l-4-2-3 2-3-2-4 2zm4 5h6m-6 4h4"/>',
    add: '<path d="M12 5v14M5 12h14"/>',
    down: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    go: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2-5l2 2m0-6v6h-6"/>',
    chart: '<path d="M3 4v17h18M8 16v-5m5 5V5m5 11V8"/>'
  };
  const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const lang = () => languages.includes(getLang()) ? getLang() : 'en';
  const t = key => copy[key][languages.indexOf(lang())];
  const locale = () => ({en:'en-GB', fr:'fr-FR', es:'es-ES', zh:'zh-CN'})[lang()];
  const currentMonth = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0,7);
  const shift = (month, delta) => new Date(Date.UTC(Number(month.slice(0,4)), Number(month.slice(5))-1+delta, 1)).toISOString().slice(0,7);
  const dateLabel = (value, options) => new Date(value + 'T00:00:00Z').toLocaleDateString(locale(), {...options, timeZone:'UTC'});
  const monthLabel = month => dateLabel(month + '-01', {month:'long', year:'numeric'});
  const shortMonth = month => dateLabel(month + '-01', {month:'short'});
  const kinds = ['bank', 'purchase', 'sale'];
  const types = {income:'income', purchase:'purchases', expense:'expense'};
  const status = key => `<span class="ac-status ac-s-${key}">${t(key)}</span>`;
  const option = (value, label, selected) => `<option value="${esc(value)}" ${value === selected ? 'selected' : ''}>${esc(label)}</option>`;
  const fileButton = (key, file, symbol) => `<button class="ac-icon" data-${key}="${esc(file.id)}" aria-label="${t(key)} · ${esc(file.name)}" title="${t(key)}">${icon(symbol)}</button>`;
  const money = cents => (cents/100).toLocaleString(locale(), {minimumFractionDigits:2, maximumFractionDigits:2});
  const cents = units => Math.round(Number(units) * 100);
  const notify = () => root.querySelector('[data-alert]');
  let api, index, book, activeId, activeMonth, currency, busy = false, noInvoices = false;
  let filter = '', query = '', limit = 20;

  function clear() {
    index = book = api = activeId = activeMonth = currency = null;
    filter = query = '';
    noInvoices = false;
    root.replaceChildren();
  }

  // A logout or account switch in another tab must also clear an already-open panel.
  SB.auth.onAuthStateChange?.((event, session) => {
    if (event === 'SIGNED_OUT' || (event === 'SIGNED_IN' && currentUser && currentUser.id !== session?.user.id)) {
      clear();
      if (root.classList.contains('act')) root.innerHTML = `<div class="ac-message" role="status">${t('unauthorized')}</div>`;
    }
  });

  function availableMonths() {
    return index.months.filter(m => m.dossierId === activeId).sort((a,b) => b.month.localeCompare(a.month));
  }

  function defaultMonth() {
    const months = availableMonths();
    const target = months.find(m => m.status === 'requested');
    const last = shift(currentMonth(), -1);
    return target?.month || (months[0]?.month > last ? months[0].month : last);
  }

  function header(months) {
    const selectedYear = activeMonth.slice(0,4);
    const now = currentMonth();
    const companies = index.dossiers.map(d => {
      const name = d.company_name || t('company');
      const duplicate = index.dossiers.some(other => other.id !== d.id && other.company_name === d.company_name);
      const label = duplicate ? name + ' · ' + (d.order_date || '').slice(0,10) + ' · ' + d.id.slice(0,6) : name;
      return option(d.id, label, activeId);
    }).join('');
    const years = Array.from({length:Number(now.slice(0,4))-1999}, (_,i) => {
      const year = String(Number(now.slice(0,4))-i);
      return option(year, year, selectedYear);
    }).join('');
    const tabs = Array.from({length:12}, (_,i) => {
      const month = selectedYear + '-' + String(i+1).padStart(2,'0');
      const key = months.find(m => m.month === month)?.status || 'empty';
      const label = monthLabel(month) + (month > now ? '' : ' · ' + t(key));
      return `<button class="ac-month ac-s-${key}" title="${esc(label)}" aria-label="${esc(label)}" aria-pressed="${month === activeMonth}" data-month="${month}" ${month > now ? 'disabled' : ''}>${shortMonth(month)}</button>`;
    }).join('');
    const company = index.dossiers.find(d => d.id === activeId);
    return `<div class="ac-flex ac-head"><h1>${t('title')}</h1><div class="ac-flex">
      ${index.dossiers.length > 1 ? `<select data-company aria-label="${t('company')}">${companies}</select>` : `<strong>${esc(company.company_name)}</strong>`}
      <button class="ac-icon" title="${t('refresh')}" aria-label="${t('refresh')}" data-refresh>${icon('refresh')}</button>
    </div></div>
    <div class="ac-calendar ac-card"><select data-year aria-label="${t('year')}">${years}</select><div class="ac-tabs">${tabs}</div></div>
    <div class="ac-flex ac-period"><h2>${monthLabel(activeMonth)}</h2>${status(book.status)}</div>
    ${book.note ? `<div class="ac-note"><strong>${t('team')}</strong><p>${esc(book.note)}</p></div>` : ''}`;
  }

  const provisional = () => book.status !== 'published' && book.files.length > 0 && !!book.estimate;
  const shownEntries = () => book.status === 'published' ? book.entries : provisional() ? book.estimate.entries : [];
  const shownTotals = m => (m?.status === 'published' ? m.totals : m?.estimateTotals) || [];

  function fileAnalysis(file) {
    if (!provisional()) return '';
    const a = file.analysis;
    const labels = [];
    if (a?.count) {
      if (a.amount && a.currency) labels.push(money(cents(a.amount)) + ' ' + a.currency);
      else labels.push(t('recognised') + ' · ' + a.count);
    } else if (!a?.excluded) {
      labels.push(t('unreadable'));
    }
    if (a?.unresolved && (a.count || a.excluded)) labels.push(t('unresolved') + ' · ' + a.unresolved);
    if (a?.excluded) labels.push(t('excluded') + ' · ' + a.excluded);
    return `<small class="${a?.unresolved || (!a?.count && !a?.excluded) ? 'ac-check-file' : ''}">${esc(labels.join('  /  '))}</small>`;
  }

  function estimateNotes() {
    const notes = ['matched', 'unresolved', 'excluded'].filter(key => book.estimate[key] > 0);
    return `<p class="ac-provisional">${t('provisional')}</p>
      ${notes.length ? `<div class="ac-analysis">${notes.map(key => `<span class="ac-${key}">${t(key)} <strong>${esc(book.estimate[key])}</strong></span>`).join('')}</div>` : ''}`;
  }

  function documents() {
    const editable = ['collecting','requested'].includes(book.status);
    const bank = book.files.some(f => f.kind === 'bank');
    const bills = book.files.some(f => f.kind !== 'bank');
    const ready = bank && (bills || noInvoices);
    const lists = kinds.map(kind => {
      const files = book.files.filter(f => f.kind === kind);
      return `<div class="ac-group">
        <div class="ac-flex"><span class="ac-symbol">${icon(kind)}</span>
        <h3>${t(kind)} <span>${files.length}</span></h3>
        ${editable ? `<input hidden type="file" data-kind="${kind}" accept=".pdf,.jpg,.jpeg,.png,.csv" multiple>
          <button class="ac-add" data-add="${kind}" aria-label="${t('add')} · ${t(kind)}" ${book.files.length >= 100 ? 'disabled' : ''}>${icon('add')}${t('add')}</button>` : ''}</div>
        ${files.map(f => `<div class="ac-flex ac-file"><span>${esc(f.name)}${fileAnalysis(f)}</span>${fileButton('download', f, 'down')}${editable ? fileButton('remove', f, 'close') : ''}</div>`).join('')}
      </div>`;
    }).join('');
    return `<section class="ac-card ac-docs">
      <h2>${t('docs')}</h2>
      ${editable ? `<p>${t('instructions')}</p><small>${t('filesHint')}</small>` : book.status === 'submitted' ? `<p>${t('submittedHint')}</p>` : ''}
      <div class="ac-groups">${lists}</div>
      ${editable ? `
        ${bills ? '' : `<label class="ac-check"><input type="checkbox" data-none ${noInvoices ? 'checked' : ''}>${t('none')}</label>`}
        <div class="ac-flex ac-send"><p>${t(!bank ? 'missingBank' : !ready ? 'missingBill' : 'ready')}</p>
          <button class="ac-primary" data-submit ${ready ? '' : 'disabled'}>${t(book.status === 'requested' ? 'resubmit' : 'submit')}${icon('go')}</button>
        </div>` : ''}
    </section>`;
  }

  function trend(months, period) {
    const bars = period.map(month => {
      const m = months.find(m => m.month === month);
      const total = shownTotals(m).find(row => row.currency === currency);
      if (!total) return {month};
      return {month, estimated:m.status !== 'published', income:cents(total.income), cost:cents(total.purchase) + cents(total.expense)};
    });
    if (!bars.some(b => b.income !== undefined)) return '';
    const max = Math.max(1, ...bars.flatMap(b => [b.income || 0,b.cost || 0]));
    return `<div class="ac-trend"><h3>${t('trend')}</h3>
      <div class="ac-bars">${bars.map(b => {
        const label = [monthLabel(b.month)];
        if (b.income !== undefined) label.push(t('income') + ' ' + money(b.income), t('total') + ' ' + money(b.cost));
        if (b.estimated) label.push(t('estimate'));
        return `<button class="${b.estimated ? 'ac-estimated-bar' : ''}" data-month="${b.month}" title="${esc(label.join(' · '))}" aria-label="${esc(label.join(' · '))}" ${b.income === undefined ? 'disabled' : ''}>
          <span>${b.income === undefined ? '–' : `<i style="height:${100*b.income/max}%"></i><i style="height:${100*b.cost/max}%"></i>`}</span>
          ${shortMonth(b.month)}</button>`;
      }).join('')}</div>
      <div class="ac-legend"><span>${t('income')}</span><span>${t('total')}</span></div><small>${t(bars.some(b => b.estimated) ? 'estimatedBars' : 'unpublished')}</small>
    </div>`;
  }

  function breakdown(rows) {
    const totals = new Map();
    const spending = rows.filter(row => row.kind !== 'income');
    // Before review some statements only have descriptions. Do not invent categories.
    const byLabel = provisional() && spending.length && !spending.some(row => row.category);
    for (const row of spending) {
      const key = (byLabel ? row.description : row.category) || t('unsorted');
      totals.set(key, (totals.get(key) || 0) + cents(row.amount));
    }
    const total = [...totals.values()].reduce((n,x) => n+x, 0);
    const sorted = [...totals.entries()].sort((a,b) => b[1]-a[1]);
    return `<div class="ac-categories"><h3>${t(byLabel ? 'byDescription' : 'breakdown')}</h3>${!total ? `<p>${t('noCosts')}</p>` :
      sorted.map(([key, amount]) => `<div class="ac-share"><div class="ac-flex"><span>${esc(key)}</span><strong>${money(amount)}</strong></div>
       <div><i style="width:${amount*100/total}%"></i></div></div>`).join('')}</div>`;
  }

  function overview(months) {
    const published = book.status === 'published';
    const period = Array.from({length:6},(_,i) => shift(activeMonth,i-5));
    const entries = shownEntries();
    const currencies = [...new Set(entries.length ? entries.map(e => e.currency)
      : months.filter(m => period.includes(m.month)).flatMap(m => shownTotals(m).map(r => r.currency)))];
    if (!currencies.includes(currency)) currency = currencies[0];
    const rows = entries.filter(e => e.currency === currency);
    const totals = {income:0,purchase:0,expense:0};
    for (const row of rows) totals[row.kind] += cents(row.amount);
    const net = totals.income - totals.purchase - totals.expense;
    const values = {income:totals.income, purchases:totals.purchase, expense:totals.expense, net};
    const bars = trend(months, period);
    const hint = published ? 'noEntries' : provisional() ? 'noEstimate' : book.files.length ? 'legacy' : 'soon';
    return `<section class="ac-card ac-overview">
      <div class="ac-flex"><div class="ac-flex"><h2>${t(provisional() ? 'estimate' : 'overview')}</h2>${provisional() ? status('verify') : ''}</div>
        ${currencies.length > 1 ? `<select data-currency aria-label="${t('currency')}">${currencies.map(c => option(c,c,currency)).join('')}</select>` : `<strong>${esc(currency)}</strong>`}
      </div>
      ${provisional() ? estimateNotes() : ''}
      ${rows.length ? `<dl>${Object.entries(values).map(([key, amount]) => `<div><dt>${t(key)}</dt><dd class="${amount < 0 ? 'ac-negative' : ''}">${money(amount)}</dd></div>`).join('')}</dl>` :
      `<div class="ac-pending">${icon('chart')}<p>${t(hint)}</p></div>`}
      ${bars || rows.length ? `<div class="ac-viz">${bars}${rows.length ? breakdown(rows) : ''}</div>` : ''}
    </section>`;
  }

  function transactionPanel() {
    if (!shownEntries().length) return '';
    return `<section class="ac-card ac-ledger"><div class="ac-flex"><h2>${t(provisional() ? 'estimatedRows' : 'transactions')} · ${esc(currency)}</h2>
      <div class="ac-flex"><input type="search" autocomplete="off" data-query aria-label="${t('search')}" placeholder="${t('search')}" value="${esc(query)}">
      <select data-type aria-label="${t('all')}">${option('', t('all'), filter)}${Object.entries(types).map(([key,label]) => option(key, t(label), filter)).join('')}</select></div>
      </div><div data-rows></div></section>`;
  }

  function ledger() {
    const container = root.querySelector('[data-rows]');
    if (!container) return;
    const rows = shownEntries().filter(row => row.currency === currency && (!filter || row.kind === filter)
      && [row.description,row.category,row.date,row.amount].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
      .sort((a,b) => b.date.localeCompare(a.date));
    const files = new Map(book.files.map(f => [f.id, f]));
    container.innerHTML = !rows.length ? `<p>${t('notFound')}</p>` : `
      <table><thead><tr><th>${t('date')}</th><th>${t('description')}</th><th>${t('category')}</th><th>${t('amount')}</th></tr></thead>
      <tbody>${rows.slice(0,limit).map(row => `<tr>
        <td>${row.date ? dateLabel(row.date, {day:'numeric',month:'short'}) : t('noDate')}</td>
        <td>${esc(row.description)} ${files.has(row.fileId) ? fileButton('download',files.get(row.fileId),'down') : ''}
          <small>${t(types[row.kind])}${files.has(row.matchedFileId) ? ` · ${t('matchedRow')} ${fileButton('download',files.get(row.matchedFileId),'down')}` : ''}</small></td>
        <td>${esc(row.category || t('unsorted'))}</td>
        <td class="${row.kind === 'income' ? 'ac-income' : ''}">${row.kind === 'income' ? '+' : '−'}${money(cents(row.amount))}</td></tr>`).join('')}</tbody></table>
      ${rows.length > limit ? `<button class="ac-add" data-more>${t('more')} · ${limit}/${rows.length}</button>` : ''}`;
  }

  function render() {
    if (!book) return;
    const months = availableMonths();
    const reports = overview(months);
    root.innerHTML = `<div class="ac-message" data-alert role="status"></div><div class="ac-content">
      ${header(months)}
      ${book.status === 'published' ? reports + transactionPanel() + documents()
        : provisional() ? reports + documents() + transactionPanel() : documents() + reports}
    </div>`;
    ledger();
  }

  function updateBook(result) {
    if (!api) return;
    if (result.dossierId !== activeId || result.month !== activeMonth) {
      clear();
      throw new Error();
    }
    book = result;
    // Keep this month's status and graph in sync with the last server response.
    index.months = index.months.filter(m => m.dossierId !== activeId || m.month !== activeMonth);
    if (book.version) index.months.push({dossierId:activeId, month:activeMonth, status:book.status, totals:book.totals || [], estimateTotals:book.estimate?.totals || []});
  }

  async function load(id, month) {
    book = null;
    root.innerHTML = `<div class="ac-message" data-alert role="status">${t('loading')}</div>`;
    if (!id) {
      api = window.LuminosBooks.client(SB);
      const result = await api.index();
      if (!api) return;
      index = result;
      if (!index.dossiers.length) {
        clear();
        root.innerHTML = `<div class="ac-card"><h1>${t('title')}</h1><p>${t('noCompany')}</p></div>`;
        return;
      }
      id = index.dossiers.find(d => d.id === activeId)?.id || index.dossiers[0].id;
    }
    if (id !== activeId) {
      activeId = id;
      activeMonth = null;
      currency = null;
    }
    activeMonth = month || activeMonth || defaultMonth();
    noInvoices = false;
    filter = query = '';
    limit = 20;
    updateBook(await api.get(activeId, activeMonth));
  }

  async function run(task) {
    if (busy) return;
    busy = true;
    const content = root.querySelector('.ac-content');
    if (content) content.inert = true;
    if (notify()) notify().textContent = t('loading');
    let problem;
    try {
      await task();
    } catch (error) {
      problem = ['unauthorized','conflict','invalid_file','duplicate','in_use','unavailable','limit'].includes(error.code) ? error.code : 'error';
      if (problem === 'unauthorized' || error.code === 'not_found') clear();
    } finally {
      busy = false;
      if (content) content.inert = false;
    }
    render();
    if (problem) {
      if (!notify()) root.innerHTML = '<div class="ac-message" data-alert role="alert"></div>';
      notify().innerHTML = `<div class="ac-flex ac-problem">${t(problem)}<button data-refresh>${icon('refresh')}${t('refresh')}</button></div>`;
      notify().scrollIntoView({block:'nearest'});
    }
  }

  async function upload(kind, files) {
    for (const [i, file] of files.entries()) {
      if (!book || !api) return;
      const message = notify();
      const label = t('scanning') + ' ' + (i+1) + '/' + files.length + ' · ' + file.name;
      message.innerHTML = `<span>${esc(label)}</span><progress aria-label="${esc(label)}" max="${files.length}" value="${i}"></progress>`;
      const bar = message.querySelector('progress');
      const progress = value => { bar.value = i + Math.max(0, Math.min(1, value)); };
      if (book.files.length >= 100) throw Object.assign(new Error(), {code:'limit'});
      if (!file.size || file.size > 15*1024*1024 || !/\.(pdf|jpe?g|png|csv)$/i.test(file.name)) {
        throw Object.assign(new Error(), {code:'invalid_file'});
      }
      const previous = new Set(book.files.map(f => f.id));
      const result = await api.upload(book,kind,file,progress);
      if (!api || !book) return;
      updateBook(result);
      if (kind !== 'bank') noInvoices = false;
      const newest = result.files.find(f => !previous.has(f.id));
      const added = shownEntries().find(e => e.fileId === newest?.id || (e.matchedFileId && e.matchedFileId === newest?.id));
      if (added) currency = added.currency;
      // Make the new totals visible immediately, even during a multi-file upload.
      query = filter = '';
      limit = 20;
      render();
      root.querySelector('.ac-content').inert = true;
      if (i === 0 && provisional() && root.classList.contains('act')) {
        root.querySelector('.ac-overview').scrollIntoView({block:'start'});
      }
    }
  }

  async function download(id) {
    const file = book.files.find(f => f.id === id);
    const blob = await api.file(book,id);
    if (!book || !api) return;
    const link = document.createElement('a');
    link.download = file.name;
    link.href = URL.createObjectURL(blob);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }

  root.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button || busy) return;
    const data = button.dataset;
    if ('refresh' in data) run(() => load());
    if (data.month) run(() => load(activeId,data.month));
    if (data.add) root.querySelector(`[data-kind="${data.add}"]`).click();
    if (data.download) run(() => download(data.download));
    if (data.remove && window.confirm(t('confirm'))) run(async () => updateBook(await api.remove(book,data.remove)));
    if ('submit' in data) run(async () => updateBook(await api.submit(book,noInvoices)));
    if ('more' in data) { limit += 20; ledger(); }
  });

  root.addEventListener('change', e => {
    if (busy) return;
    const {dataset,value} = e.target;
    if ('year' in dataset) {
      const month = value + activeMonth.slice(4);
      run(() => load(activeId, month > currentMonth() ? currentMonth() : month));
    }
    if ('company' in dataset) run(() => load(value));
    if ('currency' in dataset) { currency = value; query = filter = ''; limit = 20; render(); }
    if ('none' in dataset) { noInvoices = e.target.checked; render(); root.querySelector('[data-none]').focus({preventScroll:true}); }
    if ('type' in dataset) { filter = value; limit = 20; ledger(); }
    if (dataset.kind && e.target.files.length) run(() => upload(dataset.kind, Array.from(e.target.files)));
  });

  root.addEventListener('input', e => {
    if ('query' in e.target.dataset) { query = e.target.value; limit = 20; ledger(); }
  });
  window.LuminosAccountingClient = {
    open: () => run(() => load()),
    translate: () => { if (!busy && root.classList.contains('act')) render(); }
  };
})();
