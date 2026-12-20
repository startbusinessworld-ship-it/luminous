// Cloudflare stores the referring hostname, not the campaign attached to a transaction.
const todayStart=now=>new Date(now-27*86400000).toISOString().slice(0,10);
let cached;
// Our own counter (site_visits): referring host, or the utm_source when there is none.
async function ownSources(now) {
  const list=await require('./admin-visits').rows('site_visits_sources','day,referrer,utm,visits',todayStart(now));
  const hosts={};
  const utmHost={instagram:'instagram.com',ig:'instagram.com',facebook:'facebook.com',fb:'facebook.com',tiktok:'tiktok.com',youtube:'youtube.com',linkedin:'linkedin.com',google:'google.com'};
  for(const r of list){const h=r.referrer||utmHost[String(r.utm).toLowerCase()]||'';hosts[h]=(hosts[h]||0)+r.visits;}
  return {refs:Object.entries(hosts).map(([refererHost,visits])=>({dimensions:{refererHost},sum:{visits}})),starts:null};
}
async function sourceVisits(now) {
  if(cached && cached.until>now)return cached.value;
  try{const own=await ownSources(now);if(own.refs.length){cached={until:now+120000,value:own};return own;}}catch{}
  if(!process.env.CLOUDFLARE_ANALYTICS_READ_TOKEN)return null;
  const query=`query($account:String!,$site:String!,$from:Date!,$to:Date!){
    viewer{accounts(filter:{accountTag:$account}){
      refs:rumPageloadEventsAdaptiveGroups(limit:500,filter:{siteTag:$site,date_geq:$from,date_leq:$to},orderBy:[sum_visits_DESC]){
        dimensions{refererHost} sum{visits}
      }
      starts:rumPageloadEventsAdaptiveGroups(limit:1,filter:{siteTag:$site,date_geq:$from,date_leq:$to,requestPath:"/start"}){count}
    }}
  }`;
  const response=await fetch('https://api.cloudflare.com/client/v4/graphql',{
    method:'POST',signal:AbortSignal.timeout(6000),
    headers:{Authorization:'Bearer '+process.env.CLOUDFLARE_ANALYTICS_READ_TOKEN,'Content-Type':'application/json'},
    body:JSON.stringify({query,variables:{account:'7ec91d4d51c333a6021ef33914853ae5',site:'405e7a50c48740ff94e74d1f76deb676',from:todayStart(now),to:new Date(now).toISOString().slice(0,10)}})
  });
  if(!response.ok)return null;
  const json=await response.json(),account=json.data?.viewer?.accounts?.[0];
  if(json.errors?.length || !Array.isArray(account?.refs) || !Array.isArray(account.starts))return null;
  const value={refs:account.refs,starts:account.starts[0]?.count||0};
  cached={until:now+300000,value};
  return value;
}
module.exports={todayStart,sourceVisits};
