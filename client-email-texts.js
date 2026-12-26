// Emails to paying clients, in EN / FR / ES / ZH: file progress, refused document, official documents, reminders after
// payment and missing bank statement. Sent by lib/client-emails.js with the frame of followup-texts.js, previewed in /admin.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./followup-texts.js'));
  else root.LuminosClientEmails = factory(root.LuminosFollowups);
})(typeof self !== 'undefined' ? self : this, function (F) {
'use strict';
const {layout, para, numbered, button, hello, esc, FONT, INK, MUTED, RED, GREEN} = F.kit;
const SITE = 'https://www.luminoscorp.com', WA = 'https://wa.me/' + F.WHATSAPP;

const deFr = m => (/^[aeiouyàâéèêî]/i.test(m) ? 'd’' : 'de ') + m;
const X = {
  en: {loc: 'en-GB', co: 'your company', open: 'Open my client space', upload: 'Send my documents', help: 'Any question? Reply to this email or write to us on WhatsApp.', login: e => `Sign in, or create your account, with this email address: ${e}`, nothing: 'You have nothing to do for now.',
    footer: 'You are receiving this email because Luminos is handling your company.', eyebrow: 'Your file', docsAdded: 'These documents are ready in your client space:', sep: ': ',
    doc: {passport: 'Passport', selfie: 'Selfie with your passport', address_proof: 'Proof of address', form: 'Three company names and your activity'},
    official: {certificate: 'Certificate of Incorporation', articles: 'Articles of Association', br_certificate: 'Business Registration', directors_register: 'Register of Directors', payment_confirmation: 'Payment confirmation'},
    reason: {blurry: 'the photo is blurry or hard to read', cropped: 'the whole document must be visible', expired: 'the document has expired', mismatch: 'the name or address does not match your file', wrong: 'this is not the document we need', other: 'please send it again'},
    stage: {
      docs_verified: ['Your documents are approved', c => [`We are now checking your company names and preparing the filing for ${c}.`]],
      filing: ['Your file has been submitted', c => [`The file for ${c} has been submitted to the Hong Kong Companies Registry. It usually takes 3 to 5 days.`]],
      certificate_issued: ['Congratulations, your company is registered', c => [`The registration of ${c} in Hong Kong is complete. We add your official documents to your client space.`]],
      bank_opened: ['Next step: your business account', c => [`We now prepare the business account application for ${c} with you, for example with Airwallex or Wise.`, 'The provider reviews the application and decides whether to open the account.']],
      completed: ['Your file is complete', c => [`Everything is done for ${c}. You can find your documents in your client space at any time.`, 'We will let you know before the annual renewal date.']]
    },
    reject: {subject: 'A document needs to be sent again', title: 'A document needs to be sent again', body: 'To move your file forward, please send us this again:', after: 'Open your company in your client space, then press “Replace” next to the document.', note: 'Message from our team'},
    added: {subject: 'New documents in your client space', title: 'Your documents are ready'},
    paid: {eyebrow: 'Let’s get started', subject: {d1: 'Your company: what we need to get started', d3: 'We are waiting for your details to start', d7: 'Do you need help with your company file?'}, title: 'Let’s start setting up your company',
      access: 'Thank you for your payment. To start, we need a few details from you. It is all done online:', steps: ['Open your client space.', 'Give three company names and your activity.', 'Send your passport, a selfie with it and a proof of address.'],
      docs: 'Thank you for your payment. We only need this to start setting up your company:'},
    accounting: {eyebrow: 'Accounting', subject: m => `Your bank statement for ${m}`, title: m => `Your statement for ${m}`, body: m => ['We have not received your bank statement for ' + m + ' yet.', 'Download the PDF from your bank and add it to your client space. Your figures are updated straight away.'], after: 'No movement on your account that month? Reply “none” to this email.', button: 'Add my statement'}},
  fr: {loc: 'fr-FR', co: 'votre société', open: 'Ouvrir mon espace client', upload: 'Envoyer mes documents', help: 'Une question ? Répondez à cet e-mail ou écrivez-nous sur WhatsApp.', login: e => `Connectez-vous, ou créez votre compte, avec cette adresse : ${e}`, nothing: 'Vous n’avez rien à faire pour l’instant.',
    footer: 'Vous recevez cet e-mail parce que Luminos s’occupe de votre société.', eyebrow: 'Votre dossier', docsAdded: 'Ces documents sont disponibles dans votre espace client :', sep: ' : ',
    doc: {passport: 'Passeport', selfie: 'Selfie avec votre passeport', address_proof: 'Justificatif de domicile', form: 'Trois noms de société et votre activité'},
    official: {certificate: 'Certificat d’immatriculation', articles: 'Statuts de la société', br_certificate: 'Business Registration', directors_register: 'Registre des directeurs', payment_confirmation: 'Confirmation de paiement'},
    reason: {blurry: 'la photo est floue ou difficile à lire', cropped: 'le document doit être visible en entier', expired: 'le document est expiré', mismatch: 'le nom ou l’adresse ne correspond pas à votre dossier', wrong: 'ce n’est pas le document demandé', other: 'merci de l’envoyer à nouveau'},
    stage: {
      docs_verified: ['Vos documents sont validés', c => [`Nous vérifions maintenant vos noms de société et préparons le dépôt du dossier pour ${c}.`]],
      filing: ['Votre dossier est déposé', c => [`Le dossier pour ${c} est déposé au registre des sociétés de Hong Kong. Comptez en général 3 à 5 jours.`]],
      certificate_issued: ['Félicitations, votre société est créée', c => [`L’immatriculation à Hong Kong est terminée pour ${c}. Nous ajoutons vos documents officiels à votre espace client.`]],
      bank_opened: ['Place au compte professionnel', c => [`Nous préparons maintenant avec vous la demande de compte professionnel pour ${c}, par exemple chez Airwallex ou Wise.`, 'L’établissement étudie la demande et décide de l’ouverture.']],
      completed: ['Votre dossier est terminé', c => [`Tout est en ordre pour ${c}. Vous retrouvez vos documents à tout moment dans votre espace client.`, 'Nous vous préviendrons avant la date du renouvellement annuel.']]
    },
    reject: {subject: 'Un document est à renvoyer', title: 'Un document est à renvoyer', body: 'Pour faire avancer votre dossier, merci de nous renvoyer :', after: 'Ouvrez votre société dans votre espace client, puis cliquez sur « Remplacer » à côté du document.', note: 'Message de notre équipe'},
    added: {subject: 'De nouveaux documents dans votre espace client', title: 'Vos documents sont disponibles'},
    paid: {eyebrow: 'On commence', subject: {d1: 'Votre société : ce qu’il nous faut pour commencer', d3: 'Nous attendons vos informations pour commencer', d7: 'Besoin d’aide pour le dossier de votre société ?'}, title: 'Lançons la création de votre société',
      access: 'Merci pour votre paiement. Pour commencer, il nous faut quelques informations. Tout se fait en ligne :', steps: ['Ouvrez votre espace client.', 'Indiquez trois noms de société et votre activité.', 'Envoyez votre passeport, un selfie avec celui-ci et un justificatif de domicile.'],
      docs: 'Merci pour votre paiement. Pour lancer la création de votre société, il nous manque seulement :'},
    accounting: {eyebrow: 'Comptabilité', subject: m => `Votre relevé bancaire ${deFr(m)}`, title: m => `Votre relevé ${deFr(m)}`, body: m => ['Nous n’avons pas encore reçu votre relevé bancaire ' + deFr(m) + '.', 'Téléchargez le PDF sur le site de votre banque et ajoutez-le à votre espace client. Vos chiffres se mettent à jour aussitôt.'], after: 'Aucun mouvement sur votre compte ce mois-là ? Répondez « aucun » à cet e-mail.', button: 'Ajouter mon relevé'}},
  es: {loc: 'es-ES', co: 'tu empresa', open: 'Abrir mi espacio de cliente', upload: 'Enviar mis documentos', help: '¿Alguna duda? Responde a este email o escríbenos por WhatsApp.', login: e => `Inicia sesión, o crea tu cuenta, con esta dirección: ${e}`, nothing: 'No tienes que hacer nada por ahora.',
    footer: 'Recibes este email porque Luminos se ocupa de tu empresa.', eyebrow: 'Tu expediente', docsAdded: 'Estos documentos ya están en tu espacio de cliente:', sep: ': ',
    doc: {passport: 'Pasaporte', selfie: 'Selfie con tu pasaporte', address_proof: 'Comprobante de domicilio', form: 'Tres nombres de empresa y tu actividad'},
    official: {certificate: 'Certificado de constitución', articles: 'Estatutos de la empresa', br_certificate: 'Business Registration', directors_register: 'Registro de directores', payment_confirmation: 'Confirmación de pago'},
    reason: {blurry: 'la foto está borrosa o se lee mal', cropped: 'el documento debe verse entero', expired: 'el documento está caducado', mismatch: 'el nombre o la dirección no coincide con tu expediente', wrong: 'no es el documento que necesitamos', other: 'envíalo de nuevo, por favor'},
    stage: {
      docs_verified: ['Tus documentos están validados', c => [`Ahora comprobamos tus nombres de empresa y preparamos la solicitud para ${c}.`]],
      filing: ['Tu solicitud está presentada', c => [`La solicitud para ${c} está presentada en el registro de empresas de Hong Kong. Suele tardar de 3 a 5 días.`]],
      certificate_issued: ['Enhorabuena, tu empresa está creada', c => [`El registro en Hong Kong está terminado para ${c}. Añadimos tus documentos oficiales a tu espacio de cliente.`]],
      bank_opened: ['Siguiente paso: la cuenta de empresa', c => [`Ahora preparamos contigo la solicitud de cuenta de empresa para ${c}, por ejemplo en Airwallex o Wise.`, 'La entidad estudia la solicitud y decide si abre la cuenta.']],
      completed: ['Tu expediente está completo', c => [`Todo está listo para ${c}. Puedes consultar tus documentos cuando quieras en tu espacio de cliente.`, 'Te avisaremos antes de la fecha de renovación anual.']]
    },
    reject: {subject: 'Hay un documento que enviar de nuevo', title: 'Hay un documento que enviar de nuevo', body: 'Para avanzar con tu expediente, envíanos de nuevo:', after: 'Abre tu empresa en tu espacio de cliente y pulsa «Reemplazar» junto al documento.', note: 'Mensaje de nuestro equipo'},
    added: {subject: 'Nuevos documentos en tu espacio de cliente', title: 'Tus documentos están listos'},
    paid: {eyebrow: 'Empezamos', subject: {d1: 'Tu empresa: lo que necesitamos para empezar', d3: 'Esperamos tus datos para empezar', d7: '¿Necesitas ayuda con el expediente de tu empresa?'}, title: 'Empecemos a crear tu empresa',
      access: 'Gracias por tu pago. Para empezar necesitamos algunos datos. Todo se hace en línea:', steps: ['Abre tu espacio de cliente.', 'Indica tres nombres de empresa y tu actividad.', 'Envía tu pasaporte, un selfie con él y un comprobante de domicilio.'],
      docs: 'Gracias por tu pago. Para empezar a crear tu empresa solo nos falta:'},
    accounting: {eyebrow: 'Contabilidad', subject: m => `Tu extracto bancario de ${m}`, title: m => `Tu extracto de ${m}`, body: m => ['Todavía no hemos recibido tu extracto bancario de ' + m + '.', 'Descarga el PDF desde tu banco y añádelo a tu espacio de cliente. Tus cifras se actualizan al momento.'], after: '¿Sin movimientos ese mes? Responde «ninguno» a este email.', button: 'Añadir mi extracto'}},
  zh: {loc: 'zh-CN', co: '您的公司', open: '打开客户空间', upload: '上传文件', help: '有疑问？请回复此邮件或通过 WhatsApp 联系我们。', login: e => `请使用此邮箱登录或注册账户：${e}`, nothing: '您目前无需进行任何操作。',
    footer: '您收到此邮件是因为 Luminos 正在为您的公司提供服务。', eyebrow: '您的档案', docsAdded: '以下文件已可在客户空间查看：', sep: '：',
    doc: {passport: '护照', selfie: '手持护照自拍', address_proof: '地址证明', form: '三个公司名称及业务内容'},
    official: {certificate: '公司注册证书', articles: '公司章程', br_certificate: '商业登记证', directors_register: '董事登记册', payment_confirmation: '付款确认'},
    reason: {blurry: '照片模糊或难以辨认', cropped: '文件须完整可见', expired: '文件已过期', mismatch: '姓名或地址与档案不符', wrong: '不是所需的文件', other: '请重新上传'},
    stage: {
      docs_verified: ['您的文件已通过审核', c => [`我们正在核对公司名称，并为${c}准备注册申请。`]],
      filing: ['您的申请已提交', c => [`${c}的申请已提交至香港公司注册处，通常需要 3 至 5 天。`]],
      certificate_issued: ['恭喜，您的公司已注册成功', c => [`${c}已在香港完成注册。我们会将官方文件添加到您的客户空间。`]],
      bank_opened: ['下一步：企业账户', c => [`我们现在与您一起为${c}准备企业账户申请，例如 Airwallex 或 Wise。`, '是否开户由相关机构审核后决定。']],
      completed: ['您的业务已办理完成', c => [`${c}的所有手续均已完成。您可随时在客户空间查看文件。`, '我们会在年度续期日期前通知您。']]
    },
    reject: {subject: '有一份文件需要重新上传', title: '有一份文件需要重新上传', body: '为继续办理，请重新上传：', after: '请在客户空间打开您的公司，然后点击文件旁的“替换”。', note: '团队留言'},
    added: {subject: '客户空间有新文件', title: '您的文件已准备好'},
    paid: {eyebrow: '开始办理', subject: {d1: '您的公司：开始办理所需资料', d3: '我们正在等待您的资料', d7: '公司资料需要帮助吗？'}, title: '开始注册您的公司',
      access: '感谢您的付款。开始办理前，我们需要一些资料，全部可在线完成：', steps: ['打开您的客户空间。', '填写三个公司名称及业务内容。', '上传护照、手持护照自拍和地址证明。'],
      docs: '感谢您的付款。开始注册公司前，还需要以下资料：'},
    accounting: {eyebrow: '会计', subject: m => `您的${m}银行对账单`, title: m => `${m}对账单`, body: m => ['我们尚未收到您' + m + '的银行对账单。', '请从银行下载 PDF 并添加到客户空间，数据会立即更新。'], after: '当月账户没有交易？请回复“无”。', button: '添加对账单'}}
};
const REASONS = Object.keys(X.en.reason);
const cap = (l, s) => l === 'zh' ? s : s.charAt(0).toUpperCase() + s.slice(1);
const bullets = list => `<ul style="margin:0 0 16px;padding:0 0 0 20px;font-family:${FONT};font-size:16px;line-height:26px;color:${INK}">${list.map(i => `<li style="margin:0 0 6px">${esc(i)}</li>`).join('')}</ul>`;
const center = t => `<p style="margin:10px 0 0;text-align:center;font-family:${FONT};font-size:14px;line-height:21px;color:${MUTED}">${esc(t)}</p>`;

function build({l, name, subject, eyebrow, title, blocks, label, url, wa, image, notes = []}) {
  const x = X[l], hi = hello(l, name);
  const render = {p: para, n: numbered, u: bullets, q: ([who, t]) => `<p style="margin:0 0 16px;padding:14px 18px;background:#F6F8FC;border-radius:10px;font-family:${FONT};font-size:16px;line-height:25px;color:${INK};white-space:pre-line"><b>${esc(who)}</b>\n${esc(t)}</p>`};
  const plain = {p: t => t, n: a => a.map((s, i) => `${i + 1}. ${s}`).join('\n'), u: a => a.map(s => '- ' + s).join('\n'), q: ([who, t]) => who + '\n' + t};
  const content = para(hi) + blocks.map(([k, v]) => render[k](v)).join('') + (label ? button(label, url, wa ? GREEN : RED, wa ? 'whatsapp.png' : '') : '') + notes.map(center).join('');
  const html = layout({lang: l, subject, preview: blocks.filter(b => b[0] === 'p').map(b => b[1]).join(' '), image, width: 600, eyebrow, title, content, footer: x.footer});
  const text = [hi, '', ...blocks.map(([k, v]) => plain[k](v)), '', ...(label ? [`${label}: ${url}`, ''] : []), ...notes, '', 'Luminos · WhatsApp +852 6645 5426 · luminoscorp.com', '', x.footer].join('\n');
  return {subject, html, text};
}

// `docs` = official documents added at the same time: one email instead of two.
function stageEmail({lang, name, company, stage, docs = []}) {
  const l = F.pickLang(lang), x = X[l], [title, body] = x.stage[stage];
  return build({l, name, subject: title + (company ? ' · ' + company : ''), eyebrow: x.eyebrow, title, image: {certificate_issued: 'kit.jpg', completed: 'kit-delivery.jpg', bank_opened: 'team-office.jpg'}[stage] || 'hong-kong.jpg',
    blocks: [...body(company || x.co).map(t => ['p', t]), ...(docs.length ? [['p', x.docsAdded], ['u', docs.map(d => x.official[d] || d)]] : ['docs_verified', 'filing'].includes(stage) ? [['p', x.nothing]] : [])],
    label: x.open, url: SITE + '/dashboard?tab=documents', notes: [x.help]});
}
function officialEmail({lang, name, company, docs}) {
  const l = F.pickLang(lang), x = X[l];
  return build({l, name, subject: x.added.subject + (company ? ' · ' + company : ''), eyebrow: company || x.eyebrow, title: x.added.title, image: 'kit.jpg', blocks: [['p', x.docsAdded], ['u', docs.map(d => x.official[d] || d)]], label: x.open, url: SITE + '/dashboard?tab=documents', notes: [x.help]});
}
// docs: [{type, reason, note}]
function rejectEmail({lang, name, company, docs}) {
  const l = F.pickLang(lang), x = X[l], r = x.reject;
  return build({l, name, subject: r.subject, eyebrow: company || x.eyebrow, title: r.title, image: 'team-office.jpg',
    blocks: [['p', r.body], ['u', docs.map(d => (x.doc[String(d.type).replace('renewal_', '')] || d.name || '') + x.sep + (x.reason[d.reason] || x.reason.other))], ...docs.filter(d => d.note).map(d => ['q', [r.note, d.note]]), ['p', r.after]],
    label: x.upload, url: SITE + '/dashboard?tab=' + (docs.every(d => /^renewal_/.test(d.type)) ? 'renewal' : 'documents'), notes: [x.help]});
}
// Paid, but the client space is not opened (missing = null) or something is missing (list of X.doc keys).
function paidEmail({lang, name, step, missing, address}) {
  const l = F.pickLang(lang), x = X[l], p = x.paid;
  return build({l, name, subject: p.subject[step], eyebrow: p.eyebrow, title: p.title, image: 'kit.jpg',
    blocks: missing ? [['p', p.docs], ['u', missing.map(k => x.doc[k])]] : [['p', p.access], ['n', p.steps]], label: missing ? x.upload : x.open, url: SITE + '/dashboard?tab=uploads', notes: [x.login(address), x.help]});
}
function accountingEmail({lang, name, month}) {
  const l = F.pickLang(lang), x = X[l], a = x.accounting, m = new Date(month + 'T00:00:00Z').toLocaleDateString(x.loc, {month: 'long', year: 'numeric', timeZone: 'UTC'});
  return build({l, name, subject: a.subject(m), eyebrow: a.eyebrow, title: cap(l, a.title(m)), image: 'team-office.jpg', blocks: [...a.body(m).map(t => ['p', t]), ['p', a.after]], label: a.button, url: SITE + '/dashboard?tab=accounting', notes: [x.help]});
}
// Written by hand in the client's file.
function manualEmail({lang, name, subject, body}) {
  const l = F.pickLang(lang), x = X[l];
  return build({l, name, subject, eyebrow: 'Luminos', title: subject, image: 'team-office.jpg', blocks: body.split(/\n{2,}/).map(t => t.trim()).filter(Boolean).map(t => ['p', t]), label: 'WhatsApp', url: WA, wa: true, notes: [x.help]});
}
// The same request for a statement, short enough for WhatsApp.
function statementText({lang, name, month}) {
  const l = F.pickLang(lang), x = X[l], m = new Date(month + 'T00:00:00Z').toLocaleDateString(x.loc, {month: 'long', year: 'numeric', timeZone: 'UTC'});
  return [hello(l, name), ...x.accounting.body(m), SITE + '/dashboard?tab=accounting'].join('\n\n');
}
return {stageEmail, officialEmail, rejectEmail, paidEmail, accountingEmail, manualEmail, statementText, REASONS, STAGES: Object.keys(X.en.stage)};
});
