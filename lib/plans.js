// The Hong Kong offers (owner, 30 December 2026): one payment a year, taken automatically at the same price every year, no monthly
// payment. The words of the public pages are in scripts/build_offers.py, which reads the prices here.
// limit: transactions a month (owner, 30 December: 50 and 200). The bookkeeping codes keep their first numbers, 30 and 100: orders already carry them.
const PLANS = {
  'formation-1': {name: 'Hong Kong company', amount: 149000, bookkeeping: 'none'},
  'formation-complete': {name: 'Hong Kong company + accounting and audit', amount: 249000, bookkeeping: 'yearly-30', limit: 50},
  'formation-growth': {name: 'Hong Kong company + accounting and audit, high volume', amount: 499000, bookkeeping: 'yearly-100', limit: 200}
};
// Every plan an order can carry. formation-2 (two years) is no longer sold, its orders stay valid.
const ORDERS = [...Object.keys(PLANS), 'formation-2', 'renewal'];
const YEARLY = Object.values(PLANS).map(p => p.bookkeeping).filter(b => b !== 'none');
const ofBookkeeping = value => Object.entries(PLANS).find(([, p]) => p.bookkeeping === value) || Object.entries(PLANS)[0];

// Shown on the Stripe page, under the name of the offer: what the client gets the first year, then every year.
const DETAIL = {
  en: ['Company creation, address and company secretary for one year, help with the bank account.', n => `First year: company creation, address, company secretary, help with the bank account and accounting (up to ${n} transactions a month). Every following year, at the same price: renewal, accounting, audit and tax return.`],
  fr: ['Création de la société, adresse et secrétaire de société pour un an, aide pour le compte bancaire.', n => `Première année : création de la société, adresse, secrétaire, aide pour le compte bancaire et comptabilité (jusqu’à ${n} opérations par mois). Chaque année ensuite, au même prix : renouvellement, comptabilité, audit et déclaration d’impôt.`],
  es: ['Creación de la empresa, domicilio y secretario por un año, ayuda con la cuenta bancaria.', n => `Primer año: creación de la empresa, domicilio, secretario, ayuda con la cuenta bancaria y contabilidad (hasta ${n} movimientos al mes). Cada año siguiente, al mismo precio: renovación, contabilidad, auditoría y declaración de impuestos.`],
  zh: ['公司注册、一年注册地址和公司秘书、协助申请银行账户。', n => `第一年：公司注册、注册地址、公司秘书、协助申请银行账户和记账（每月最多 ${n} 笔）。之后每年，价格相同：续期、记账、审计和报税。`]
};
function detail(plan, lang) {
  const [base, more] = DETAIL[lang] || DETAIL.en, {limit} = PLANS[plan];
  return limit ? more(limit) : base;
}

// Under the button of the Stripe page.
const YEARLY_NOTE = {
  en: 'One payment a year. Your offer renews automatically every year at the same price. You can stop the automatic renewal at any time in your client space.',
  fr: 'Un seul paiement par an. Votre offre se renouvelle automatiquement chaque année, au même prix. Vous pouvez arrêter le renouvellement automatique à tout moment dans votre espace client.',
  es: 'Un solo pago al año. Tu oferta se renueva automáticamente cada año, al mismo precio. Puedes detener la renovación automática cuando quieras en tu espacio de cliente.',
  zh: '每年只付款一次。方案每年按相同价格自动续期。您可随时在客户空间停止自动续期。'
};
// The part of a Stripe checkout that sells an offer: a yearly subscription. Its metadata tells lib/yearly.js what each new year is.
function checkout(plan, lang, title, metadata, about = detail(plan, lang)) {
  const offer = PLANS[plan], {referral_code} = metadata;
  return {
    mode: 'subscription',
    line_items: [{quantity: 1, price_data: {currency: 'usd', unit_amount: offer.amount, recurring: {interval: 'year'}, product_data: {name: title, description: about}}}],
    custom_text: {submit: {message: YEARLY_NOTE[lang] || YEARLY_NOTE.en}},
    subscription_data: {metadata: {kind: 'yearly', plan, bookkeeping: offer.bookkeeping, ...(referral_code && {referral_code})}},
    metadata: {...metadata, years: '1', bookkeeping: offer.bookkeeping}
  };
}

module.exports = {PLANS, ORDERS, YEARLY, ofBookkeeping, checkout};
