// Accounting in the client space: drop a document, see the new figures at once.
// LuminosAccountingView.mount(element, {api, lang}). api: load(), send(file, currency), retry(id, currency), remove(id), category(lineId, category),
// each resolving to the snapshot of lib/accounting.js.
(function () {
  'use strict';
  const M = window.LuminosAccounting;
  const LOCALE = {en: 'en-GB', fr: 'fr-FR', es: 'es-ES', zh: 'zh-CN'};
  const ACCEPT = {'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'text/csv': 'csv'}, ZIP_DOCS = 30;
  const T = {
    en: {title: 'Accounting', drop: 'Drop your bank statement or your invoices', dropSub: 'The PDF downloaded from your bank is best. CSV, photos and zip files also work.', choose: 'Choose a document',
      reading: 'Reading…', sending: 'Sending…', read: 'Read', moves: n => n === 1 ? '1 transaction' : n + ' transactions', no: 'Not read', again: 'Send another document', remove: 'Remove',
      in: 'Money in', out: 'Money out', tax: 'Estimated tax', left: 'What you keep', est: 'Automatic estimate in US dollars. The Luminos team checks everything before filing.',
      months: 'Month by month', where: 'Where your money goes', inv: 'Invoices you issued', paid: 'Paid', due: 'Waiting for payment', noDate: 'No figures yet',
      list: 'Transactions read', date: 'Date', label: 'Label', cat: 'Category', amount: 'Amount', more: 'Show all', twice: 'Already counted', empty: 'Your figures appear here as soon as you drop your first statement.', which: 'Which currency is this account in?', use: 'Use this currency',
      missing: c => 'Not included yet, no exchange rate: ' + c, dup: 'This document was already there. Nothing was counted twice.', failed: 'Something went wrong. Try again in a moment.', big: 'This file is too large (10 MB maximum).', type: 'This format is not accepted. Send a PDF, a CSV, a photo (JPG, PNG) or a zip.', many: 'You have sent many documents this month. Contact us on WhatsApp.',
      sort: 'Choose a category for these expenses in the list below.', only: 'Show only', allCats: 'Show all categories',
      opening: 'Opening…', waiting: 'Waiting', stay: 'Keep this page open until everything has been read.', skipped: n => 'Left out, format not accepted: ' + n, zipNone: 'This zip contains no PDF, CSV or photo.', zipMany: 'This zip contains more than 30 documents. Split it into several zips.', zipBig: 'This zip is too large (50 MB maximum). Split it into several zips.', zipPassword: 'This zip is protected by a password. Send a version without a password.', zipBad: 'We could not open this zip. Choose the documents directly, you can select several at once.',
      offer: 'Follow your accounting here', offerSub: 'Drop your bank statements and invoices. You see what comes in, what goes out and what you keep. We file your accounts.', offerPrice: 'Your accounting is included in the Complete and Growth offers, with the annual audit and the tax return. Write to us on WhatsApp to change your offer.', ask: 'Write to us on WhatsApp', waMsg: 'Hello, I would like Luminos to do the accounting of my Hong Kong company.', payDue: 'Pay the invoice', opening: 'Opening the payment page…', ended: 'Your accounting has stopped. Your documents and figures are kept. Write to us to get them back.', pending: 'Your payment is being confirmed. This page opens on its own as soon as it is.', payFail: 'The payment page did not open. Nothing was charged. Please try again.', plan: 'Subscription: USD 99 per month, no commitment.', stop: 'Stop the subscription', sure: 'Stop the subscription? You keep access until the end of the month already paid, and your documents are kept.', yes: 'Yes, stop it', keep: 'Keep it', ends: d => 'Subscription stopped. You keep access until ' + d + ', and your documents are kept.', resume: 'Resume the subscription',
      E: {photo: 'This photo is not sharp enough to be read. Take it again flat, in good light, with the whole page visible, or send the PDF downloaded from your bank. No figure was added.', scan: 'This PDF only contains a picture that we cannot read. Send the PDF downloaded from your bank. No figure was added.', password: 'This PDF is protected by a password. Send a version without a password.', format: 'We do not recognise this document. Send the statement in PDF, downloaded from your bank. No figure was added.', balance: 'The amounts read do not match the balance printed on the statement. Send the PDF downloaded from your bank. No figure was added.', empty: 'We found no transaction in this document.', too_long: 'This document is too long. Send one month at a time.', invoice: 'We could not read the total or the date of this invoice. Send it in PDF.', locked: 'The accounts for this period are already with our team. Contact us on WhatsApp.', server: 'The reading was interrupted. Try again.'},
      C: {sales: 'Sales', other_income: 'Other income', goods: 'Goods and suppliers', shipping: 'Delivery', ads: 'Advertising', software: 'Subscriptions and software', salaries: 'Salaries and freelancers', services: 'Accountant, lawyer, advice', hotels: 'Hotels', flights: 'Flights', transport: 'Taxis and transport', meals: 'Restaurants', rent: 'Rent and office', telecom: 'Phone and internet', company: 'Company fees and taxes', fees: 'Bank fees', cash: 'Cash withdrawals', misc: 'Other', other_expense: 'To be sorted', transfer: 'Transfer, not counted', owner: 'Owner, not counted'}},
    fr: {title: 'Comptabilité', drop: 'Déposez votre relevé bancaire ou vos factures', dropSub: 'Le PDF téléchargé depuis votre banque est l’idéal. Le CSV, la photo et le zip marchent aussi.', choose: 'Choisir un document',
      reading: 'Lecture…', sending: 'Envoi…', read: 'Lu', moves: n => n === 1 ? '1 opération' : n + ' opérations', no: 'Non lu', again: 'Envoyer un autre document', remove: 'Retirer',
      in: 'Ce qui rentre', out: 'Ce qui sort', tax: 'Impôt estimé', left: 'Ce qui vous reste', est: 'Estimation automatique en dollars US. L’équipe Luminos contrôle tout avant de déposer vos comptes.',
      months: 'Mois par mois', where: 'Où part votre argent', inv: 'Vos factures émises', paid: 'Payée', due: 'En attente de paiement', noDate: 'Pas encore de chiffres',
      list: 'Opérations lues', date: 'Date', label: 'Libellé', cat: 'Catégorie', amount: 'Montant', more: 'Tout afficher', twice: 'Déjà compté', empty: 'Vos chiffres s’affichent ici dès votre premier relevé.', which: 'Quelle est la devise de ce compte ?', use: 'Utiliser cette devise',
      missing: c => 'Pas encore compté, taux de change indisponible : ' + c, dup: 'Ce document était déjà là. Rien n’est compté deux fois.', failed: 'Un problème est survenu. Réessayez dans un instant.', big: 'Ce fichier est trop lourd (10 Mo maximum).', type: 'Ce format n’est pas accepté. Envoyez un PDF, un CSV, une photo (JPG, PNG) ou un zip.', many: 'Vous avez envoyé beaucoup de documents ce mois-ci. Écrivez-nous sur WhatsApp.',
      sort: 'Choisissez une catégorie pour ces dépenses dans la liste plus bas.', only: 'Voir seulement', allCats: 'Voir toutes les catégories',
      opening: 'Ouverture…', waiting: 'En attente', stay: 'Gardez cette page ouverte jusqu’à la fin de la lecture.', skipped: n => 'Laissés de côté, format non accepté : ' + n, zipNone: 'Ce zip ne contient ni PDF, ni CSV, ni photo.', zipMany: 'Ce zip contient plus de 30 documents. Répartissez-les dans plusieurs zips.', zipBig: 'Ce zip est trop lourd (50 Mo maximum). Répartissez les documents dans plusieurs zips.', zipPassword: 'Ce zip est protégé par un mot de passe. Envoyez une version sans mot de passe.', zipBad: 'Nous n’avons pas pu ouvrir ce zip. Choisissez directement les documents, vous pouvez en sélectionner plusieurs à la fois.',
      offer: 'Suivez votre comptabilité ici', offerSub: 'Déposez vos relevés bancaires et vos factures. Vous voyez ce qui rentre, ce qui sort et ce qui vous reste. Nous déposons vos comptes.', offerPrice: 'La comptabilité est comprise dans les offres Complète et Croissance, avec l’audit annuel et la déclaration d’impôt. Écrivez-nous sur WhatsApp pour changer d’offre.', ask: 'Nous écrire sur WhatsApp', waMsg: 'Bonjour, je voudrais que Luminos fasse la comptabilité de ma société à Hong Kong.', payDue: 'Payer la facture', opening: 'Ouverture du paiement…', ended: 'Votre comptabilité est arrêtée. Vos documents et vos chiffres sont conservés. Écrivez-nous pour les retrouver.', pending: 'Votre paiement est en cours de confirmation. Cette page s’ouvre toute seule dès que c’est fait.', payFail: 'La page de paiement ne s’est pas ouverte. Rien n’a été débité. Réessayez.', plan: 'Abonnement : 99 USD par mois, sans engagement.', stop: 'Arrêter l’abonnement', sure: 'Arrêter l’abonnement ? Vous gardez l’accès jusqu’à la fin du mois déjà payé, et vos documents sont conservés.', yes: 'Oui, arrêter', keep: 'Le garder', ends: d => 'Abonnement arrêté. Vous gardez l’accès jusqu’au ' + d + ', et vos documents sont conservés.', resume: 'Reprendre l’abonnement',
      E: {photo: 'Cette photo n’est pas assez lisible. Reprenez-la bien à plat, avec de la lumière et la page entière, ou envoyez le PDF téléchargé depuis votre banque. Aucun chiffre n’a été ajouté.', scan: 'Ce PDF contient seulement une image que nous n’arrivons pas à lire. Envoyez le PDF téléchargé depuis votre banque. Aucun chiffre n’a été ajouté.', password: 'Ce PDF est protégé par un mot de passe. Envoyez une version sans mot de passe.', format: 'Nous ne reconnaissons pas ce document. Envoyez le relevé en PDF, téléchargé depuis votre banque. Aucun chiffre n’a été ajouté.', balance: 'Les montants lus ne correspondent pas au solde du relevé. Envoyez le PDF téléchargé depuis votre banque. Aucun chiffre n’a été ajouté.', empty: 'Nous n’avons trouvé aucune opération dans ce document.', too_long: 'Ce document est trop long. Envoyez un mois à la fois.', invoice: 'Nous n’avons pas pu lire le total ou la date de cette facture. Envoyez-la en PDF.', locked: 'Les comptes de cette période sont déjà chez notre équipe. Écrivez-nous sur WhatsApp.', server: 'La lecture a été interrompue. Réessayez.'},
      C: {sales: 'Ventes', other_income: 'Autres revenus', goods: 'Marchandises et fournisseurs', shipping: 'Livraison', ads: 'Publicité', software: 'Abonnements et logiciels', salaries: 'Salaires et freelances', services: 'Comptable, avocat, conseil', hotels: 'Hôtels', flights: 'Billets d’avion', transport: 'Taxis et transports', meals: 'Restaurants', rent: 'Loyer et bureau', telecom: 'Téléphone et internet', company: 'Frais de société et impôts', fees: 'Frais bancaires', cash: 'Retraits d’espèces', misc: 'Autres', other_expense: 'À classer', transfer: 'Virement interne, non compté', owner: 'Dirigeant, non compté'}},
    es: {title: 'Contabilidad', drop: 'Suelta tu extracto bancario o tus facturas', dropSub: 'Lo ideal es el PDF descargado de tu banco. También sirven el CSV, la foto y el zip.', choose: 'Elegir un documento',
      reading: 'Leyendo…', sending: 'Enviando…', read: 'Leído', moves: n => n === 1 ? '1 movimiento' : n + ' movimientos', no: 'No leído', again: 'Enviar otro documento', remove: 'Quitar',
      in: 'Lo que entra', out: 'Lo que sale', tax: 'Impuesto estimado', left: 'Lo que te queda', est: 'Estimación automática en dólares de EE. UU. El equipo de Luminos lo revisa todo antes de presentar tus cuentas.',
      months: 'Mes a mes', where: 'Adónde va tu dinero', inv: 'Facturas que emitiste', paid: 'Pagada', due: 'Pendiente de pago', noDate: 'Aún sin cifras',
      list: 'Movimientos leídos', date: 'Fecha', label: 'Concepto', cat: 'Categoría', amount: 'Importe', more: 'Ver todo', twice: 'Ya contado', empty: 'Tus cifras aparecen aquí con tu primer extracto.', which: '¿En qué divisa está esta cuenta?', use: 'Usar esta divisa',
      missing: c => 'Aún sin contar, no hay tipo de cambio: ' + c, dup: 'Este documento ya estaba. Nada se cuenta dos veces.', failed: 'Ha ocurrido un problema. Inténtalo en un momento.', big: 'El archivo es demasiado grande (10 MB como máximo).', type: 'Formato no aceptado. Envía un PDF, un CSV, una foto (JPG, PNG) o un zip.', many: 'Has enviado muchos documentos este mes. Escríbenos por WhatsApp.',
      sort: 'Elige una categoría para estos gastos en la lista de abajo.', only: 'Ver solo', allCats: 'Ver todas las categorías',
      opening: 'Abriendo…', waiting: 'En espera', stay: 'Deja esta página abierta hasta que termine la lectura.', skipped: n => 'Omitidos, formato no aceptado: ' + n, zipNone: 'Este zip no contiene ningún PDF, CSV ni foto.', zipMany: 'Este zip contiene más de 30 documentos. Repártelos en varios zips.', zipBig: 'Este zip es demasiado grande (50 MB como máximo). Reparte los documentos en varios zips.', zipPassword: 'Este zip tiene contraseña. Envía una versión sin contraseña.', zipBad: 'No hemos podido abrir este zip. Elige directamente los documentos, puedes seleccionar varios a la vez.',
      offer: 'Sigue tu contabilidad aquí', offerSub: 'Suelta tus extractos y facturas. Ves lo que entra, lo que sale y lo que te queda. Nosotros presentamos tus cuentas.', offerPrice: 'La contabilidad está incluida en las ofertas Completa y Crecimiento, con la auditoría anual y la declaración de impuestos. Escríbenos por WhatsApp para cambiar de oferta.', ask: 'Escríbenos por WhatsApp', waMsg: 'Hola, quisiera que Luminos lleve la contabilidad de mi empresa en Hong Kong.', payDue: 'Pagar la factura', opening: 'Abriendo el pago…', ended: 'Tu contabilidad está detenida. Tus documentos y tus cifras se conservan. Escríbenos para recuperarlos.', pending: 'Tu pago se está confirmando. Esta página se abre sola en cuanto termine.', payFail: 'La página de pago no se abrió. No se ha cobrado nada. Inténtalo de nuevo.', plan: 'Suscripción: 99 USD al mes, sin permanencia.', stop: 'Detener la suscripción', sure: '¿Detener la suscripción? Conservas el acceso hasta el final del mes ya pagado, y tus documentos se conservan.', yes: 'Sí, detener', keep: 'Mantenerla', ends: d => 'Suscripción detenida. Conservas el acceso hasta el ' + d + ', y tus documentos se conservan.', resume: 'Reanudar la suscripción',
      E: {photo: 'Esta foto no se lee bien. Repítela en plano, con buena luz y la página entera, o envía el PDF descargado de tu banco. No se ha añadido ninguna cifra.', scan: 'Este PDF solo contiene una imagen que no podemos leer. Envía el PDF descargado de tu banco. No se ha añadido ninguna cifra.', password: 'Este PDF tiene contraseña. Envía una versión sin contraseña.', format: 'No reconocemos este documento. Envía el extracto en PDF, descargado de tu banco. No se ha añadido ninguna cifra.', balance: 'Los importes leídos no coinciden con el saldo del extracto. Envía el PDF descargado de tu banco. No se ha añadido ninguna cifra.', empty: 'No hemos encontrado movimientos en este documento.', too_long: 'El documento es demasiado largo. Envía un mes cada vez.', invoice: 'No hemos podido leer el total o la fecha de esta factura. Envíala en PDF.', locked: 'Las cuentas de este período ya las tiene nuestro equipo. Escríbenos por WhatsApp.', server: 'La lectura se interrumpió. Inténtalo de nuevo.'},
      C: {sales: 'Ventas', other_income: 'Otros ingresos', goods: 'Mercancías y proveedores', shipping: 'Envíos', ads: 'Publicidad', software: 'Suscripciones y software', salaries: 'Salarios y autónomos', services: 'Contable, abogado, asesoría', hotels: 'Hoteles', flights: 'Vuelos', transport: 'Taxis y transporte', meals: 'Restaurantes', rent: 'Alquiler y oficina', telecom: 'Teléfono e internet', company: 'Gastos de sociedad e impuestos', fees: 'Comisiones bancarias', cash: 'Retiradas de efectivo', misc: 'Otros', other_expense: 'Por clasificar', transfer: 'Traspaso, no cuenta', owner: 'Propietario, no cuenta'}},
    zh: {title: '账目', drop: '上传银行对账单或发票', dropSub: '建议上传从银行下载的 PDF。CSV、照片和 zip 压缩包也可以。', choose: '选择文件',
      reading: '读取中…', sending: '上传中…', read: '已读取', moves: n => n + ' 笔交易', no: '未读取', again: '重新上传', remove: '移除',
      in: '收入', out: '支出', tax: '预计税款', left: '结余', est: '自动估算，以美元显示。Luminos 团队会在报送前全部核对。',
      months: '每月情况', where: '支出去向', inv: '您开出的发票', paid: '已付款', due: '等待付款', noDate: '暂无数据',
      list: '已读取的交易', date: '日期', label: '摘要', cat: '类别', amount: '金额', more: '显示全部', twice: '已计入', empty: '上传第一份对账单后，数据会显示在这里。', which: '该账户使用哪种货币？', use: '使用该货币',
      missing: c => '暂无汇率，尚未计入：' + c, dup: '该文件已上传过，没有重复计算。', failed: '出现问题，请稍后重试。', big: '文件过大（最大 10 MB）。', type: '不支持该格式。请上传 PDF、CSV、照片（JPG、PNG）或 zip 压缩包。', many: '本月上传的文件较多，请通过 WhatsApp 联系我们。',
      sort: '请在下方列表中为这些支出选择类别。', only: '只看', allCats: '查看所有类别',
      opening: '打开中…', waiting: '等待中', stay: '读取完成前请不要关闭此页面。', skipped: n => '已跳过，格式不支持：' + n, zipNone: '该压缩包中没有 PDF、CSV 或照片。', zipMany: '该压缩包中的文件超过 30 个，请分成多个压缩包。', zipBig: '压缩包过大（最大 50 MB），请分成多个压缩包。', zipPassword: '该压缩包有密码保护，请上传无密码的版本。', zipBad: '无法打开该压缩包。请直接选择文件，可一次选择多个。',
      offer: '在这里查看您的账目', offerSub: '上传银行对账单和发票，即可看到收入、支出和结余。由我们报送账目。', offerPrice: '全包方案和成长方案包含记账、年度审计和报税。如需更换方案，请通过 WhatsApp 联系我们。', ask: '通过 WhatsApp 联系我们', waMsg: '您好，我希望由 Luminos 为我的香港公司记账。', payDue: '支付账单', opening: '正在打开付款页面…', ended: '您的记账服务已停止。文件和数据均已保留，请联系我们恢复。', pending: '正在确认您的付款，确认后本页会自动打开。', payFail: '付款页面未能打开，未扣款。请重试。', plan: '订阅：每月 99 美元，无需承诺期。', stop: '停止订阅', sure: '确定停止订阅？您可使用至已付费月份结束，文件会保留。', yes: '确定停止', keep: '继续订阅', ends: d => '订阅已停止。您可使用至 ' + d + '，文件会保留。', resume: '恢复订阅',
      E: {photo: '照片不够清晰，无法读取。请在光线充足处平放重拍整页，或上传从银行下载的 PDF。未添加任何数据。', scan: '该 PDF 只包含无法读取的图片。请上传从银行下载的 PDF。未添加任何数据。', password: '该 PDF 有密码保护，请上传无密码的版本。', format: '无法识别该文件。请上传从银行下载的 PDF 对账单。未添加任何数据。', balance: '读取的金额与对账单余额不符。请上传从银行下载的 PDF。未添加任何数据。', empty: '该文件中没有找到交易。', too_long: '文件过长，请每次上传一个月。', invoice: '无法读取该发票的总额或日期，请上传 PDF。', locked: '该期间的账目已交给我们的团队，请通过 WhatsApp 联系我们。', server: '读取中断，请重试。'},
      C: {sales: '销售', other_income: '其他收入', goods: '货物和供应商', shipping: '快递物流', ads: '广告', software: '订阅和软件', salaries: '工资和自由职业者', services: '会计、律师、咨询', hotels: '酒店', flights: '机票', transport: '出租车和交通', meals: '餐饮', rent: '租金和办公室', telecom: '电话和网络', company: '公司费用和税款', fees: '银行费用', cash: '提取现金', misc: '其他', other_expense: '待分类', transfer: '内部转账，不计入', owner: '股东往来，不计入'}}
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

  function mount(root, {api, lang = 'en'}) {
    let t = T[lang] || T.en, loc = LOCALE[lang] || LOCALE.en, data = null, before = null, busy = [], notes = [], all = false, picked = null, only = null, paying = false, payFailed = false, stopping = false;
    root.classList.add('acc');
    const usd = n => new Intl.NumberFormat(loc, {style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0}).format(n || 0);
    const sum = (n, c) => new Intl.NumberFormat(loc, {style: 'currency', currency: c}).format(n);
    const date = d => new Date(d + 'T00:00:00Z').toLocaleDateString(loc, {day: 'numeric', month: 'short', timeZone: 'UTC'});
    const month = (m, style) => new Date(m + 'T00:00:00Z').toLocaleDateString(loc, {month: style, timeZone: 'UTC'});
    const years = () => [...new Set(data.lines.map(l => +l.line_date.slice(0, 4)))].sort((a, b) => b - a);
    const current = () => { const ys = years(); return ys.includes(picked) ? picked : ys[0] || new Date().getFullYear(); };
    const figures = d => M.year(d.lines, current(), d.rates, d.tax_status);

    function fileRow(f) {
      const bad = f.status === 'failed', n = data.lines.filter(l => l.file_id === f.id).length;
      const state = f.status === 'reading' ? ['go', t.reading] : bad ? ['no', t.no] : ['ok', f.kind === 'statement' ? t.read + ', ' + t.moves(n) : t.read];
      const ask = f.error === 'currency';
      const msg = !bad ? '' : `<div class="msg" role="alert">${ask ? esc(t.which) : esc(t.E[f.error] || t.E.server)}<div class="rw">${ask
        ? `<select data-cur="${esc(f.id)}" aria-label="${esc(t.which)}">${['USD', 'HKD', 'EUR', 'GBP', 'CNY', 'SGD', 'AUD', 'CAD', 'CHF', 'JPY', 'AED'].map(c => `<option>${c}</option>`).join('')}</select><button class="r" type="button" data-use="${esc(f.id)}">${esc(t.use)}</button>`
        : `<button class="r" type="button" data-again="${esc(f.id)}">${esc(t.again)}</button>`}</div></div>`;
      return `<li class="${bad ? 'no' : ''}"><span class="nm">${esc(f.file_name)}</span><span class="pill ${state[0]}">${esc(state[1])}</span><button class="x" type="button" data-del="${esc(f.id)}" aria-label="${esc(t.remove + ' ' + f.file_name)}">${esc(t.remove)}</button>${msg}</li>`;
    }

    // The monthly subscription, only for a client who pays one.
    function planRow() {
      const plan = data.subscription; if (!plan) return '';
      if (plan.ends) return `<div class="plan mu"><span>${esc(t.ends(new Date(plan.ends + 'T00:00:00Z').toLocaleDateString(loc, {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'})))}</span><button class="x" type="button" data-plan="resume">${esc(t.resume)}</button></div>`;
      if (stopping) return `<div class="plan" role="alert"><span>${esc(t.sure)}</span><button type="button" data-plan="stop">${esc(t.yes)}</button><button type="button" data-plan="">${esc(t.keep)}</button></div>`;
      return `<div class="plan mu"><span>${esc(t.plan)}</span><button class="x" type="button" data-plan="ask">${esc(t.stop)}</button></div>`;
    }

    function draw() {
      if (!data) { root.innerHTML = '<p class="mu" role="status">…</p>'; return; }
      if (!data.access) {
        root.innerHTML = `<h2>${esc(t.title)}</h2><section class="card offer">${data.pending ? `<p role="status">${esc(t.pending)}</p>` : `<h2>${esc(t.offer)}</h2><p>${esc(data.ended ? t.ended : t.offerSub)}</p><p class="mu">${esc(t.offerPrice)}</p>${payFailed ? `<p class="bad" role="alert">${esc(t.payFail)}</p>` : ''}${data.unpaid ? `<button class="r" type="button" data-pay ${paying ? 'disabled' : ''}>${esc(paying ? t.opening : t.payDue)}</button>` : `<a class="r" href="https://wa.me/85266455426?text=${encodeURIComponent(t.waMsg)}" target="_blank" rel="noopener">${esc(t.ask)}</a>`}`}</section>`;
        return;
      }
      const y = current(), now = figures(data), old = before && figures(before), ys = years(), has = data.lines.length > 0;
      const kpi = (key, label, color, sign) => { const d = old ? now[key] - old[key] : 0;
        return `<div><span class="mu">${color ? `<i class="key" style="background:var(--${color})"></i>` : ''}${esc(label)}</span><strong>${esc(usd(now[key]))}</strong>${Math.round(d) ? `<em>${d > 0 ? '+' : '−'} ${esc(usd(Math.abs(d)))}</em>` : ''}</div>`; };
            // Only the categories used, the largest first, and what is still to be sorted at the end.
      const last = k => k === 'other_expense', spent = M.EXPENSE.map(k => [k, -(now.byCategory[k] || 0)]).filter(c => c[1] > 0).sort((a, b) => last(a[0]) - last(b[0]) || b[1] - a[1]), top = Math.max(...spent.map(c => c[1]));
      if (only && !spent.some(c => c[0] === only)) only = null;
      const closed = ['audit', 'filed'].includes(data.filing_status) && y <= data.filing_year;
      const cat = l => l.excluded ? esc(t.twice) : closed || !M.EXPENSE.includes(l.category) ? esc(t.C[l.category] || l.category)
        : `<select class="cat${last(l.category) ? ' todo' : ''}" data-cat="${esc(l.id)}" aria-label="${esc(t.cat + ', ' + l.description)}">${M.EXPENSE.map(k => `<option value="${k}" ${k === l.category ? 'selected' : ''}>${esc(t.C[k])}</option>`).join('')}</select>`;
      const bills = data.files.filter(f => f.kind === 'sales_invoice' && f.status === 'read'), paid = M.matchInvoices(bills, data.lines).paid;
      const mine = data.lines.filter(l => +l.line_date.slice(0, 4) === y && (!only || l.category === only && !l.excluded)).sort((a, b) => a.line_date < b.line_date ? 1 : -1), shown = all ? mine : mine.slice(0, 8);
      root.innerHTML = `<div class="hd"><h2>${esc(t.title)}</h2>${ys.length > 1 ? `<select data-year aria-label="${esc(t.date)}">${ys.map(v => `<option ${v === y ? 'selected' : ''}>${v}</option>`).join('')}</select>` : has ? `<span class="mu">${y}</span>` : ''}</div>
        <div class="drop" data-drop><b>${esc(t.drop)}</b><span class="mu">${esc(t.dropSub)}</span><button class="r" type="button" data-pick>${esc(t.choose)}</button><input type="file" multiple hidden accept=".pdf,.csv,.jpg,.jpeg,.png,.webp,.zip" aria-label="${esc(t.choose)}"></div>
        <ul class="files" aria-live="polite">${notes.map(n => `<li class="${n.bad ? 'no' : ''}"><span class="nm">${esc(n.name ? n.name + ' : ' : '')}${esc(n.text)}</span></li>`).join('')}${busy.map(b => `<li><span class="nm">${esc(b.name)}</span><span class="pill go">${esc(t[b.step])}</span></li>`).join('')}${busy.length > 1 ? `<li><span class="mu">${esc(t.stay)}</span></li>` : ''}${data.files.filter(f => f.status === 'failed').map(fileRow).join('')}</ul>
        <section class="card kp">${kpi('income', t.in, 'in')}${kpi('expense', t.out, 'out')}${kpi('tax', t.tax)}${kpi('left', t.left)}</section>
        <p class="mu">${esc(has ? t.est : t.empty)}${now.missing.length ? ' ' + esc(t.missing(now.missing.join(', '))) : ''}</p>
        ${has ? `<section class="card ch"><h3>${esc(t.months)}</h3><p class="mu"><i class="key" style="background:var(--in)"></i>${esc(t.in)} &nbsp; <i class="key" style="background:var(--out)"></i>${esc(t.out)}</p><svg class="g" role="img" aria-label="${esc(now.months.filter(m => m.count).map(m => month(m.month, 'long') + ': ' + usd(m.income) + ' / ' + usd(m.expense)).join('; '))}"></svg><div class="tip" hidden></div></section>` : ''}
        ${spent.length || bills.length ? `<div class="two">${spent.length ? `<section class="card"><h3>${esc(t.where)}</h3>${spent.map(([k, v]) => `<button type="button" class="bar${last(k) ? ' todo' : ''}" data-only="${k}" aria-pressed="${k === only}" title="${esc(t.only + ' : ' + t.C[k])}"><span class="bl"><span>${esc(t.C[k])}</span><b>${esc(usd(v))}</b></span><i style="width:${v / top * 100}%"></i></button>`).join('')}${spent.some(c => last(c[0])) && !closed ? `<p class="mu" style="margin-top:12px">${esc(t.sort)}</p>` : ''}</section>` : ''}${bills.length ? `<section class="card"><h3>${esc(t.inv)}</h3><table><tbody>${bills.map(b => `<tr><td>${esc([b.details.number, b.details.customer].filter(Boolean).join(', ') || b.file_name)}<br><span class="mu">${esc(sum(b.details.total, b.details.currency))}</span></td><td class="n"><span class="pill ${paid[b.id] ? 'ok' : 'wt'}">${esc(paid[b.id] ? t.paid : t.due)}</span></td></tr>`).join('')}</tbody></table></section>` : ''}</div>` : ''}
        ${mine.length ? `<section class="card" data-list><h3>${esc(t.list)}${only ? ' : ' + esc(t.C[only]) : ''}</h3>${only ? `<button type="button" data-only="" style="margin-top:10px">${esc(t.allCats)}</button>` : ''}<table><thead><tr><th>${esc(t.date)}</th><th>${esc(t.label)}</th><th class="n">${esc(t.amount)}</th></tr></thead><tbody>${shown.map(l => `<tr class="${l.excluded ? 'off' : ''}"><td>${esc(date(l.line_date))}</td><td>${esc(l.description)}<div class="mu">${cat(l)}</div></td><td class="n">${esc(sum(l.amount, l.currency))}</td></tr>`).join('')}</tbody></table>${mine.length > shown.length ? `<button type="button" data-all style="margin-top:12px">${esc(t.more)} (${mine.length})</button>` : ''}</section>` : ''}
        ${data.files.some(f => f.status !== 'failed') ? `<ul class="files">${data.files.filter(f => f.status !== 'failed').map(fileRow).join('')}</ul>` : ''}${planRow()}`;
      chart(now.months);
    }

    function chart(months) {
      const s = root.querySelector('svg.g'); if (!s) return;
      const W = s.clientWidth, H = 230, L = 52, B = 26, top = 14; if (!W) return;
      const peak = Math.max(1, ...months.flatMap(m => [m.income, m.expense])), unit = 10 ** Math.floor(Math.log10(peak)), max = [1, 2, 4, 5, 10].map(k => k * unit).find(v => v >= peak);
      const py = v => H - B - (H - B - top) * Math.max(0, v) / max, bw = (W - L) / 12, w = Math.min(18, bw / 2 - 2);
      const col = (x, v, c) => { if (!(v > 0)) return ''; const h = Math.max(1, H - B - py(v)), r = Math.min(4, w / 2, h); return `<path fill="var(--${c})" d="M${x} ${H - B}v${r - h}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z"/>`; };
      const short = new Intl.NumberFormat(loc, {notation: 'compact', maximumFractionDigits: 1});
      s.innerHTML = [0, max / 2, max].map(v => `<line x1="${L}" x2="${W}" y1="${py(v)}" y2="${py(v)}" stroke="#e1e5eb"/><text x="0" y="${py(v) + 4}">${esc(short.format(v))}</text>`).join('')
        + months.map((m, i) => { const cx = L + bw * (i + .5); return col(cx - w - 1, m.income, 'in') + col(cx + 1, m.expense, 'out') + `<text x="${cx}" y="${H - 6}" text-anchor="middle">${esc(month(m.month, bw < 40 ? 'narrow' : 'short'))}</text><rect data-i="${i}" x="${cx - bw / 2}" y="0" width="${bw}" height="${H - B}" fill="transparent"/>`; }).join('');
      s.onpointermove = s.onpointerdown = e => {
        const r = e.target.closest('[data-i]'), tip = root.querySelector('.tip'), m = r && months[r.dataset.i];
        tip.hidden = !m?.count; if (tip.hidden) return;
        tip.innerHTML = `<b>${esc(month(m.month, 'long'))}</b><br>${esc(t.in)} ${esc(usd(m.income))}<br>${esc(t.out)} ${esc(usd(m.expense))}`;
        const P = s.parentNode.getBoundingClientRect(), q = r.getBoundingClientRect(), h = tip.offsetWidth / 2;
        tip.style.left = Math.min(Math.max(q.left + q.width / 2 - P.left, h + 4), P.width - h - 4) + 'px';
        tip.style.top = Math.max(tip.offsetHeight + 4, q.top - P.top + py(Math.max(m.income, m.expense)) - 6) + 'px';
      };
      s.onpointerleave = () => { root.querySelector('.tip').hidden = true; };
    }

    const known = {too_many: 'many', size: 'big', type: 'type', zip_none: 'zipNone', zip_many: 'zipMany', zip_big: 'zipBig', zip_password: 'zipPassword', zip_bad: 'zipBad'};
    const oops = (e, name) => { notes.push({name, bad: true, text: t[known[e?.message]] || t.failed}); draw(); };
    function settle(next, name) { before = data; data = next; if (next.notice === 'duplicate') notes.push({name, text: t.dup}); draw(); }

    const EXT = {pdf: 'application/pdf', csv: 'text/csv', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp'};
    const extension = name => /\.([a-z0-9]+)$/i.exec(name)?.[1].toLowerCase();
    const isZip = file => extension(file.name) === 'zip' || /^application\/(x-)?zip(-compressed)?$/.test(file.type);

    // Sends one document. The answer says whether the next ones are worth sending.
    async function sendOne(row, mime, content) {
      try { const file = await content(), next = await api.send(file, mime, () => { row.step = 'reading'; draw(); }); busy = busy.filter(b => b !== row); settle(next, row.name); }
      catch (e) { busy = busy.filter(b => b !== row); oops(e, row.name); return e?.message !== 'too_many'; }
      return true;
    }

    // The zip is opened here and never sent: each document inside follows the same path as if it had been dropped alone.
    async function sendZip(file, row) {
      let docs;
      try {
        const inside = await window.LuminosZip.open(file), other = inside.filter(f => !EXT[extension(f.name)]).map(f => f.name);
        docs = inside.filter(f => EXT[extension(f.name)]);
        if (other.length) notes.push({name: file.name, text: t.skipped(other.slice(0, 10).join(', ') + (other.length > 10 ? '… (' + other.length + ')' : ''))});
        if (!docs.length) throw new Error('zip_none');
        if (docs.length > ZIP_DOCS) throw new Error('zip_many');
      } catch (e) { busy = busy.filter(b => b !== row); return oops(e, file.name); }
      const rows = docs.map(d => ({name: d.name, step: 'waiting'}));
      busy.splice(busy.indexOf(row), 1, ...rows); draw();
      for (const [i, d] of docs.entries()) {
        const mime = EXT[extension(d.name)]; rows[i].step = 'sending'; draw();
        if (!await sendOne(rows[i], mime, async () => new File([await d.bytes()], d.name, {type: mime}))) { busy = busy.filter(b => !rows.includes(b)); draw(); break; }
      }
    }

    // One document at a time, so that overlapping statements are compared with what is already there.
    let queue = Promise.resolve();
    function add(files) {
      notes = [];
      for (const file of files) {
        if (isZip(file)) { const row = {name: file.name, step: 'opening'}; busy.push(row); queue = queue.then(() => sendZip(file, row)); continue; }
        const mime = extension(file.name) === 'csv' ? 'text/csv' : file.type;
        if (!ACCEPT[mime]) { notes.push({name: file.name, bad: true, text: t.type}); continue; }
        if (file.size > 10 * 1024 * 1024) { notes.push({name: file.name, bad: true, text: t.big}); continue; }
        const row = {name: file.name, step: 'sending'}; busy.push(row);
        queue = queue.then(() => sendOne(row, mime, async () => file));
      }
      draw();
      return queue;
    }
    window.addEventListener('beforeunload', e => { if (busy.length) e.preventDefault(); });
    let replaced = null;
    root.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      const d = b.dataset, input = root.querySelector('input[type=file]');
      try {
        if ('pick' in d) { replaced = null; input.click(); }
        else if (d.again) { replaced = d.again; input.click(); }
        else if (d.del) { b.disabled = true; notes = []; settle(await api.remove(d.del)); }
        else if (d.use) { b.disabled = true; notes = []; settle(await api.retry(d.use, root.querySelector(`[data-cur="${CSS.escape(d.use)}"]`).value)); }
        else if ('pay' in d) {
          paying = true; payFailed = false; draw();
          try { const {url} = await api.subscribe(); location.assign(url); }
          catch (err) { paying = false; if (['subscribed', 'pending'].includes(err?.message)) await load(); else { payFailed = true; draw(); } }
        }
        else if ('plan' in d) {
          stopping = d.plan === 'ask';
          if (['stop', 'resume'].includes(d.plan)) { b.disabled = true; notes = []; settle(await api.plan(d.plan)); } else draw();
          root.querySelector('[data-plan]')?.focus({preventScroll: true});
        }
        else if ('all' in d) { all = true; draw(); }
        else if ('only' in d) { only = d.only === only ? null : d.only || null; all = false; draw(); if (only) root.querySelector('[data-list]').scrollIntoView({behavior: 'smooth', block: 'start'}); }
      } catch (err) { oops(err); }
    });
    root.addEventListener('change', async e => {
      if (e.target.type === 'file') {
        const files = [...e.target.files], old = replaced; replaced = null;
        if (!files.length) return;
        if (old) { try { data = await api.remove(old); } catch { /* the old document stays listed */ } }
        add(files);
      } else if (e.target.dataset.cat) {
        const id = e.target.dataset.cat; e.target.disabled = true; notes = [];
        try { settle(await api.category(id, e.target.value)); } catch (err) { oops(err); }
        root.querySelector(`[data-cat="${CSS.escape(id)}"]`)?.focus({preventScroll: true});
      } else if ('year' in e.target.dataset) { picked = +e.target.value; before = null; draw(); }
    });
    const over = e => { const z = root.querySelector('[data-drop]'); if (!z || !e.dataTransfer?.types.includes('Files')) return; e.preventDefault(); z.classList.toggle('over', e.type === 'dragover'); if (e.type === 'drop') { z.classList.remove('over'); add([...e.dataTransfer.files]); } };
    root.addEventListener('dragover', over); root.addEventListener('dragleave', over); root.addEventListener('drop', over);
    let width = 0; new ResizeObserver(() => { if (data?.access && root.clientWidth !== width) { width = root.clientWidth; chart(figures(data).months); } }).observe(root);

    draw();
    let checks = 0;
    const load = async () => {
      try { data = await api.load(); before = null; draw(); } catch { root.innerHTML = `<p role="alert">${esc(t.failed)}</p>`; }
      if (data?.pending && checks++ < 12) setTimeout(load, 5000);
    };
    // Back from Stripe with the browser's Back button.
    window.addEventListener('pageshow', e => { if (e.persisted && paying) { paying = false; load(); } });
    return {ready: load(), load, add, setLang(l) { t = T[l] || T.en; loc = LOCALE[l] || LOCALE.en; if (data) draw(); }};
  }
  window.LuminosAccountingView = {mount};
})();
