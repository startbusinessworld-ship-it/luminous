// Emails of the accounting service, in the language of the client space.
const URL = 'https://www.luminoscorp.com/dashboard?tab=accounting';
const LOCALE = {en: 'en-GB', fr: 'fr-FR', es: 'es-ES', zh: 'zh-CN'};
const T = {
  en: {hi: 'Hello', button: 'Open my accounting', bye: 'The Luminos team',
    published: m => ['Your accounts for ' + m + ' are ready', 'We have checked your documents. Your income, your expenses and what is left are in your client space.'],
    question: m => ['A question about your accounts for ' + m, 'We need one detail to finish this month:'],
    first: m => ['Send your bank statement for ' + m, 'Add your bank statement and the invoices you issued in ' + m + '. We take care of the rest.'],
    second: m => ['Reminder: your bank statement for ' + m, 'We have not received your bank statement yet. Without it we cannot prepare your accounts for ' + m + '.']},
  fr: {hi: 'Bonjour', button: 'Ouvrir ma comptabilité', bye: 'L’équipe Luminos',
    published: m => ['Votre comptabilité de ' + m + ' est prête', 'Nous avons vérifié vos documents. Vos revenus, vos dépenses et ce qui vous reste sont dans votre espace client.'],
    question: m => ['Une question sur votre comptabilité de ' + m, 'Il nous manque une précision pour terminer ce mois :'],
    first: m => ['Envoyez votre relevé bancaire de ' + m, 'Ajoutez votre relevé bancaire et les factures que vous avez émises en ' + m + '. Nous nous occupons du reste.'],
    second: m => ['Rappel : votre relevé bancaire de ' + m, 'Nous n’avons pas encore reçu votre relevé bancaire. Sans lui, nous ne pouvons pas préparer votre comptabilité de ' + m + '.']},
  es: {hi: 'Hola', button: 'Abrir mi contabilidad', bye: 'El equipo de Luminos',
    published: m => ['Tu contabilidad de ' + m + ' está lista', 'Hemos revisado tus documentos. Tus ingresos, tus gastos y lo que te queda están en tu espacio de cliente.'],
    question: m => ['Una pregunta sobre tu contabilidad de ' + m, 'Nos falta un dato para terminar este mes:'],
    first: m => ['Envía tu extracto bancario de ' + m, 'Añade tu extracto bancario y las facturas que emitiste en ' + m + '. Nosotros nos ocupamos del resto.'],
    second: m => ['Recordatorio: tu extracto bancario de ' + m, 'Todavía no hemos recibido tu extracto bancario. Sin él no podemos preparar tu contabilidad de ' + m + '.']},
  zh: {hi: '您好', button: '打开我的账目', bye: 'Luminos 团队',
    published: m => [m + '的账目已完成', '我们已核对您的文件。收入、支出和结余已显示在您的客户空间。'],
    question: m => ['关于' + m + '账目的问题', '要完成本月账目，我们还需要确认一点：'],
    first: m => ['请提交' + m + '的银行对账单', '请上传' + m + '的银行对账单和您开出的发票，其余由我们处理。'],
    second: m => ['提醒：' + m + '的银行对账单', '我们尚未收到您的银行对账单，因此无法准备' + m + '的账目。']}
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const lang = l => T[l] ? l : 'en';
const monthName = (month, l) => new Date(month + 'T00:00:00Z').toLocaleDateString(LOCALE[lang(l)], {month: 'long', year: 'numeric', timeZone: 'UTC'});
function email(kind, {lang: l, month, name, question}) {
  const t = T[lang(l)], [subject, body] = t[kind](monthName(month, l));
  const hello = t.hi + (name ? ' ' + name : '') + ',';
  const quote = question ? '<p style="background:#f5f7fa;border-radius:8px;padding:14px 16px;white-space:pre-wrap">' + esc(question) + '</p>' : '';
  return {subject,
    text: [hello, body, question, t.button + ': ' + URL, t.bye].filter(Boolean).join('\n\n'),
    html: `<div style="background:#eff1f5;padding:32px 12px;font-family:Arial,Helvetica,sans-serif;color:#161e2b;font-size:16px;line-height:25px"><div style="max-width:520px;margin:auto;background:#fff;border-radius:12px;padding:32px"><p style="margin:0 0 20px;font-size:24px;font-weight:bold">Luminos</p><p>${esc(hello)}</p><p>${esc(body)}</p>${quote}<p style="margin:26px 0"><a href="${URL}" style="background:#cd1238;color:#fff;text-decoration:none;border-radius:7px;padding:14px 22px;font-weight:bold">${esc(t.button)}</a></p><p>${esc(t.bye)}</p></div></div>`};
}
module.exports = {email, lang, monthName};
