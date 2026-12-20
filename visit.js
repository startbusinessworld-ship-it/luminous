// First-party visit counter for the admin dashboard. One visit = a browsing session
// (no page seen for 30 minutes). Sends only the page path, the referring site and the
// utm_source; the country is read on the server from Vercel's geo header. No cookies.
(function () {
  try {
    if (navigator.webdriver || !navigator.sendBeacon) return;
    var key = 'lum_visit', now = Date.now(), last = Number(localStorage.getItem(key)) || 0;
    localStorage.setItem(key, String(now));
    if (now - last < 30 * 60 * 1000) return;
    var ref = '';
    try { var r = new URL(document.referrer); if (r.hostname !== location.hostname) ref = r.hostname; } catch (e) {}
    var utm = new URLSearchParams(location.search).get('utm_source') || '';
    navigator.sendBeacon('/api/track', new Blob([JSON.stringify({visit: 1, path: location.pathname, ref: ref, utm: utm})], {type: 'application/json'}));
  } catch (e) {}
})();
