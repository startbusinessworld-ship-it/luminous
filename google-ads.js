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

  // Partner links (?ref=CODE) work on every page, articles included: keep the code 30 days
  // (same keys as fintech.js, which already does this on the main pages) and count the click once.
  try {
    var refParam = new URLSearchParams(location.search).get('ref');
    if (refParam && /^[A-Za-z0-9_-]{2,40}$/.test(refParam) && !document.querySelector('script[src*="fintech.js"]')) {
      localStorage.setItem('lum_ref', refParam);
      localStorage.setItem('lum_ref_ts', Date.now().toString());
      fetch('/api/track', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({code: refParam}), keepalive: true}).catch(function () {});
    }
  } catch (e) {}
  // The partner code kept for this visitor, or '' (used to tag WhatsApp messages).
  window.luminosRef = function () {
    try {
      var code = localStorage.getItem('lum_ref'), at = Number(localStorage.getItem('lum_ref_ts') || 0);
      return code && Date.now() - at < 30 * 864e5 ? code : '';
    } catch (e) { return ''; }
  };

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
