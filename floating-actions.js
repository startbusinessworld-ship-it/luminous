// "Start" (bottom left) and WhatsApp (bottom right) on every public page (owner, 27 December). Loaded by google-ads.js, which is on all of them.
// The home, Hong Kong and similar pages carry the two buttons in their HTML; this file adds them where they are missing.
(() => {
  const path = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  // Pages where the visitor is already ordering, signing in or in the client area
  if (/^\/(?:(?:fr|es|zh)\/)?(?:start|formation|renewal|resume|success|confirm|login|dashboard|admin|og-generator|blog-template)(?:[-/]|$)/.test(path)) return;
  if (/\/create-company-hong-kong$|\/hong-kong-company-renewal$/.test(path)) return;
  // The articles that rank on Google stay exactly as they are (scripts/locked-pages.json; list written by scripts/floating_actions.py)
  const LOCKED = ["/articles/airwallex-batch-transfer-one-payment-failed", "/articles/airwallex-business-account-hong-kong-guide", "/articles/airwallex-card-charged-twice-pending", "/articles/airwallex-hong-kong-swift-sha-our-fees", "/articles/airwallex-hong-kong-usd-invoice-ach-or-swift", "/articles/airwallex-invoices-payment-records-workflow", "/articles/airwallex-payment-links-deposit-and-balance", "/articles/airwallex-returned-supplier-transfer-retry", "/articles/airwallex-vs-wise-business-hong-kong", "/articles/apostille-hong-kong-company-document-overseas", "/articles/business-contracts-accessible-connected-payments", "/articles/business-registration-hong-kong-guide", "/articles/can-a-foreigner-set-up-a-company-in-hong-kong", "/articles/china-company-registration-documents-licence-application", "/articles/company-document-file-purpose-folder-questions", "/articles/company-formation-business-account-two-files", "/articles/compte-bancaire-hong-kong", "/articles/creer-societe-hong-kong", "/articles/creer-societe-hong-kong-compte-airwallex", "/articles/describe-business-activity-company-preparation", "/articles/does-hong-kong-company-need-chinese-name", "/articles/english-chinese-hong-kong-company-name", "/articles/expected-transactions-business-account-narrative", "/articles/hire-first-employee-hong-kong-company", "/articles/hk-vs-singapore", "/articles/hong-kong-brn-former-company-number-client", "/articles/hong-kong-certificate-continuing-registration-proof", "/articles/hong-kong-company-documents-ci-br-nnc1-articles", "/articles/hong-kong-company-formation", "/articles/hong-kong-company-not-work-residence-permission", "/articles/hong-kong-company-ownership-records-shareholders", "/articles/hong-kong-company-renewal", "/articles/hong-kong-consulting-contract-work-in-two-countries", "/articles/hong-kong-corporate-tax-rates", "/articles/hong-kong-director-residence-company-address", "/articles/hong-kong-offshore-tax", "/articles/hong-kong-or-china-company", "/articles/hong-kong-seven-year-business-records", "/articles/hong-kong-significant-controllers-register-who", "/articles/import-export-orders-invoices-payment-evidence", "/articles/is-hong-kong-tax-free", "/articles/missing-airwallex-swift-transfer-payment-proof", "/articles/open-stripe-account-hong-kong", "/articles/organising-invoices-statements-throughout-year", "/articles/paypal-business-hong-kong-receive-payments", "/articles/prepare-airwallex-business-account-application", "/articles/prix-societe-hong-kong", "/articles/remboursement-partiel-stripe-retour-commande", "/articles/remote-hong-kong-incorporation-no-travel", "/articles/set-up-hong-kong-company-from-abroad", "/articles/sole-director-company-secretary-hong-kong", "/articles/stripe-dispute-goods-not-received-two-parcels", "/articles/stripe-partial-refund-one-item-returned", "/articles/why-hong-kong", "/articles/wise-business-hong-kong-company", "/guides/hong-kong-tax-on-offshore-profits"];
  if (LOCKED.includes(path)) return;
  // The free guide by e-mail, at the end of the articles, guides and videos (free-guide.js); not on those about China only
  if (/^\/(?:(?:fr|es|zh)\/)?(?:(?:articles|guides|videos)\/|blog$|videos$)/.test(path) && !(/chin[ae]/.test(path) && !/hong-?kong/.test(path)) && !document.querySelector('script[src^="/free-guide.js"]')) {
    const css = document.createElement('link'), js = document.createElement('script');
    css.rel = 'stylesheet'; css.href = '/free-guide.css?v=1'; css.onload = () => document.head.append(js);
    js.src = '/free-guide.js?v=1';
    document.head.append(css);
  }
  const lang = (document.documentElement.lang || 'en').slice(0, 2);
  const T = {
    en: ['Start now', 'Start now with Luminos', 'Contact Luminos on WhatsApp'],
    fr: ['Commencer', 'Démarrer avec Luminos', 'Contacter Luminos sur WhatsApp'],
    es: ['Empezar', 'Empezar con Luminos', 'Contactar con Luminos por WhatsApp'],
    zh: ['立即开始', '联系 Luminos 开始办理', '通过 WhatsApp 联系 Luminos']
  };
  const code = T[lang] ? lang : 'en', [word, startLabel, waLabel] = T[code];
  const add = () => {
    if (!document.querySelector('link[href^="/floating-actions.css"]')) {
      const css = document.createElement('link');
      css.rel = 'stylesheet'; css.href = '/floating-actions.css?v=3';
      css.onload = place; css.onerror = () => {};
      document.head.append(css);
    } else place();
  };
  const place = () => {
    if (!document.querySelector('.floating-start')) {
      const a = document.createElement('a');
      a.className = 'floating-start'; a.href = '/start?lang=' + code; a.setAttribute('aria-label', startLabel);
      const s = document.createElement('span'); s.textContent = word; a.append(s);
      document.body.append(a);
    }
    if (!document.querySelector('.floating-contact')) {
      const a = document.createElement('a');
      a.className = 'floating-contact'; a.href = 'https://wa.me/85266455426'; a.target = '_blank'; a.rel = 'noopener';
      a.setAttribute('aria-label', waLabel); a.title = waLabel; a.style.cssText = 'background:#25D366;color:#fff';
      a.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="currentColor" aria-hidden="true" viewBox="0 0 16 16"><path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.916.81 2.049c.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232"/></svg>';
      document.body.append(a);
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();
