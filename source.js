// Only carry a public channel label through the current navigation.
// No tracking IDs, cookies, or storage. Ignore arbitrary campaign values.
(function () {
  const codes = ['instagram','facebook','youtube','tiktok','google','google_ads','meta_ads','partner','linkedin','email','bing'];
  const labels = ['Instagram','Facebook','YouTube','TikTok','Google','Google Ads','Meta Ads','Partenaire','LinkedIn','Email','Bing'];
  const query = new URLSearchParams(location.search);
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  let via = (query.get('utm_source') || query.get('via') || '').toLowerCase();
  if (via==='meta') via='meta_ads';
  if (via==='google' && ['cpc','ppc','paid'].includes(query.get('utm_medium'))) via='google_ads';
  if (['facebook','instagram'].includes(via) && ['cpc','paid_social'].includes(query.get('utm_medium'))) via='meta_ads';
  if (query.has('ref')) via='partner';
  if (!codes.includes(via)) {
    let host='';
    try { host=new URL(document.referrer).hostname; } catch {}
    via = codes.find(code=>host===code+'.com'||host.endsWith('.'+code+'.com'));
    if (/^(www\.)?google\.(fr|co\.uk|ca|be|ch|es|com\.hk)$/.test(host)) via='google';
    if (host==='youtu.be') via='youtube';
  }
  if (!via) return;
  const label=labels[codes.indexOf(via)];
  const attach = url => {
    if (url.origin===location.origin && !url.searchParams.has('utm_source') && !url.searchParams.has('via')) {
      url.searchParams.set('via',via);
    }
    return url;
  };
  window.luminosChannel={via, label, path: path => attach(new URL(path,location.origin)).href};
  function prepare(event) {
    const a=event.target.closest?.('a[href]');
    if (!a || a.getAttribute('href').startsWith('#') || a.closest('.public-locales')) return;
    const url = new URL(a.href,location.href);
    if (url.hostname==='wa.me' && url.pathname==='/85266455426') {
      const str=url.searchParams.get('text')||'';
      const ref=window.luminosRef?window.luminosRef():'';
      const tag='['+(ref?'Partenaire '+ref:label)+']';
      if (!str.startsWith(tag)) {
        url.searchParams.set('text',tag+' '+str);
        a.href=url.href;
      }
    } else if (url.origin===location.origin && /^\/(?:$|start$|formation$|renewal$|blog$|pricing$|how-it-works$|affiliate$|guides\/|articles\/|(?:fr|es|zh)(?:\/|$))/.test(url.pathname)) {
      a.href=attach(url).href;
    }
  }
  document.addEventListener('click',prepare,true);
  document.addEventListener('auxclick',prepare,true);
})();
