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
    var query = new URLSearchParams(location.search), utm = query.get('utm_source') || '';
    // A click on a Google ad: told apart from the free results of Google. The click id itself is not kept.
    if (query.has('gclid') || query.has('gbraid') || query.has('wbraid') || (utm === 'google' && /^(cpc|ppc|paid)$/.test(query.get('utm_medium') || ''))) utm = 'google_ads';
    if (/^(facebook|instagram|fb|ig)$/.test(utm) && /^(cpc|paid|paid_social)$/.test(query.get('utm_medium') || '')) utm = 'meta_ads';
    navigator.sendBeacon('/api/track', new Blob([JSON.stringify({visit: 1, path: location.pathname, ref: ref, utm: utm})], {type: 'application/json'}));
  } catch (e) {}
})();

// Steps of the Hong Kong purchase, for "Où les visiteurs s'arrêtent" in the admin dashboard.
// Each step is sent once per tab session with a random id that is forgotten with the tab:
// no email, no answer typed, no cookie. The Luminos team's own browsers are left out.
(function () {
  try {
    if (navigator.webdriver || !navigator.sendBeacon || localStorage.getItem('lum_admin_name') || localStorage.getItem('lum_admin_lang')) return;
    var send = window.luminosStep = function (step) {
      try {
        var state = JSON.parse(sessionStorage.getItem('lum_run') || 'null') || {id: crypto.randomUUID(), seen: []};
        if (state.seen.indexOf(step) !== -1) return;
        state.seen.push(step);
        sessionStorage.setItem('lum_run', JSON.stringify(state));
        navigator.sendBeacon('/api/track', new Blob([JSON.stringify({step: step, run: state.id, lang: (document.documentElement.lang || 'en').slice(0, 2),
          device: matchMedia('(max-width: 760px)').matches ? 'mobile' : 'desktop'})], {type: 'application/json'}));
      } catch (e) {}
    };
    var path = location.pathname.replace(/\.html$/, '').replace(/^\/(fr|es|zh)(?=\/)/, '');
    if (path === '/hong-kong' || path === '/pricing') send('page');
    if (path !== '/start' && path !== '/formation') return;
    var screens = [['email-step', 'email'], ['choice-step', 'country'], ['address-step', 'address'], ['plan-title', 'plan']]
      .map(function (s) { return [document.getElementById(s[0]), s[1]]; }).filter(function (s) { return s[0]; });
    var look = function () { screens.forEach(function (s) { if (!s[0].closest('[hidden]')) send(s[1]); }); };
    // After "load", so that a visitor sent straight to a later screen is not counted on the first one.
    var begin = function () {
      setTimeout(function () {
        look();
        new MutationObserver(look).observe(document.body, {subtree: true, attributes: true, attributeFilter: ['hidden']});
      }, 0);
    };
    if (document.readyState === 'complete') begin(); else addEventListener('load', begin);
    // Renewals, China and visas leave this purchase on purpose: not an abandon.
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('#choice-step a.option');
      // source.js may have rewritten the link as a full address: compare the path, not the attribute.
      if (a && !/^\/formation(\.html)?$/.test(a.pathname)) send('other');
    }, true);
  } catch (e) {}
})();
