/* Google Ads tag (AW-18644762242) + "WhatsApp click" conversion. */
(function () {
  var AW_ID = 'AW-18644762242';
  var WA_SEND_TO = AW_ID + '/XABfCP3m1NAdEIL9wbpF';
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + AW_ID;
  (document.head || document.documentElement).appendChild(s);
  gtag('js', new Date());
  gtag('config', AW_ID);

  var WA = /^(https?:)?\/\/(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com|web\.whatsapp\.com)\//i;
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || !WA.test(a.getAttribute('href') || '')) return;
    if (window.luminosWaFormHandles && window.luminosWaFormHandles(a)) return; // counted by whatsapp-form.js when WhatsApp opens
    luminosWaConversion();
  }, true);
  function luminosWaConversion() {
    gtag('event', 'conversion', { send_to: WA_SEND_TO, transport_type: 'beacon' });
  }
  window.luminosWaConversion = luminosWaConversion;

  // Load the WhatsApp contact form on every public page (not in the client area).
  if (!/^\/(dashboard|admin)/.test(location.pathname) && !document.querySelector('script[src^="/whatsapp-form.js"]')) {
    var f = document.createElement('script');
    f.defer = true;
    f.src = '/whatsapp-form.js?v=2';
    (document.head || document.documentElement).appendChild(f);
  }
})();
