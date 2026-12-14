const channels = new Set(['instagram','facebook','youtube','tiktok','google','google_ads','meta_ads','partner','linkedin','email','bing']);
function channel(value) {
  return channels.has(value) ? value : 'unknown';
}
function referer(host) {
  const name=String(host||'').toLowerCase();
  if (/^(www\.)?google\.(com|fr|co\.uk|ca|be|ch|es|com\.hk)$/.test(name)) return 'google';
  if (name==='youtu.be') return 'youtube';
  const domain=name.split('.').slice(-2);
  if(domain[1]==='com' && ['facebook','instagram','youtube','tiktok','linkedin','bing'].includes(domain[0]))return domain[0];
  return 'unknown';
}
module.exports={channel,referer};
