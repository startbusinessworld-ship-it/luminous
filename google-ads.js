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
    if (refParam && /^[A-Za-z0-9][A-Za-z0-9._-]{1,39}$/.test(refParam) && !document.querySelector('script[src*="fintech.js"]')) {
      var again = localStorage.getItem('lum_ref') === refParam && Date.now() - Number(localStorage.getItem('lum_ref_ts') || 0) < 864e5;
      localStorage.setItem('lum_ref', refParam);
      localStorage.setItem('lum_ref_ts', Date.now().toString());
      fetch('/api/track', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({code: refParam, again: again}), keepalive: true}).catch(function () {});
    } else if (!refParam) {
      // /api/track also keeps the code in a cookie shared by luminoscorp.com and www.luminoscorp.com, for the
      // visitor who moves from one to the other or comes back in Safari after a week. Newest click wins.
      var kept = document.cookie.match(/(?:^|;\s*)lum_ref=([^;~]+)~(\d+)/);
      if (kept && Number(kept[2]) > Number(localStorage.getItem('lum_ref_ts') || 0) + 6e4) {
        localStorage.setItem('lum_ref', kept[1]);
        localStorage.setItem('lum_ref_ts', kept[2]);
      }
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

  // "Start" and WhatsApp buttons at the bottom of every public page (floating-actions.js decides where).
  if (!document.querySelector('script[src^="/floating-actions.js"]')) {
    var b = document.createElement('script');
    b.defer = true;
    b.src = '/floating-actions.js?v=2';
    (document.head || document.documentElement).appendChild(b);
  }
})();
