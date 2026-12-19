// Open a chat only. Never send a customer's application data in this URL.
(() => {
  const messages = {
    "en": "Hello Luminos, how much does it cost to renew my Hong Kong company? What is included?",
    "fr": "Bonjour Luminos, quel est le tarif pour renouveler ma société à Hong Kong et que comprend-il ?",
    "es": "Hola Luminos, ¿cuánto cuesta la renovación anual de mi empresa en Hong Kong y qué incluye?",
    "zh": "您好，请问香港公司年审的费用是多少？包含哪些服务？"
  };
  function whatsApp(locale) {
    const text = Object.hasOwn(messages, locale) ? messages[locale] : messages.en;
    return 'https://wa.me/85266455426?text=' + encodeURIComponent(text);
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = whatsApp;
    return;
  }
  const params = new URLSearchParams(location.search);
  function destination() {
    const locale = document.querySelector('.locale-picker select')?.value ||
      params.get('lang') || document.documentElement.lang;
    return whatsApp(locale);
  }
  function refresh() {
    document.querySelectorAll('[data-renew-contact]').forEach(link => { link.href = destination(); });
  }
  refresh();
  document.querySelector('.locale-picker select')?.addEventListener('change', refresh);
  if (document.getElementById('renewal-title') || ['service','plan','type'].some(key => params.get(key) === 'renewal')) {
    location.replace(destination());
  }
})();
