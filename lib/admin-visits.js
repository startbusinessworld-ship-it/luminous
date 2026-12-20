const account='7ec91d4d51c333a6021ef33914853ae5';
const site='405e7a50c48740ff94e74d1f76deb676';
const day=86400000;
const iso=time=>new Date(time).toISOString().slice(0,10);
let snapshot;
module.exports=async function readVisits(){
  if(!process.env.CLOUDFLARE_ANALYTICS_READ_TOKEN)return {available:false};
  if(snapshot && snapshot.until>Date.now())return snapshot.value;
  const today=Date.parse(iso(Date.now()));
  const start=Math.max(today-89*day,Date.parse('2026-12-04'));
  const days={},countries={};let countriesOk=true;
  for(let cursor=start;cursor<=today;cursor+=28*day){
    const end=Math.min(today,cursor+27*day);
    const response=await fetch('https://api.cloudflare.com/client/v4/graphql',{method:'POST',headers:{Authorization:'Bearer '+process.env.CLOUDFLARE_ANALYTICS_READ_TOKEN,'Content-Type':'application/json'},signal:AbortSignal.timeout(8000),body:JSON.stringify({query:`query($account:String!,$site:String!,$from:Date!,$to:Date!){viewer{accounts(filter:{accountTag:$account}){rumPageloadEventsAdaptiveGroups(limit:32,filter:{siteTag:$site,date_geq:$from,date_leq:$to},orderBy:[date_ASC]){dimensions{date} sum{visits}}}}}`,variables:{account,site,from:iso(cursor),to:iso(end)}})});
    if(!response.ok)throw Error('Analytics unavailable');
    const json=await response.json(),rows=json.data?.viewer?.accounts?.[0]?.rumPageloadEventsAdaptiveGroups;
    if(json.errors?.length || !Array.isArray(rows))throw Error('Analytics unavailable');
    for(const row of rows)days[row.dimensions.date]=row.sum.visits;
    // Visits per country (ISO code), per day. Optional: the totals stay available if this query fails.
    try{
      const byCountry=await fetch('https://api.cloudflare.com/client/v4/graphql',{method:'POST',headers:{Authorization:'Bearer '+process.env.CLOUDFLARE_ANALYTICS_READ_TOKEN,'Content-Type':'application/json'},signal:AbortSignal.timeout(8000),body:JSON.stringify({query:`query($account:String!,$site:String!,$from:Date!,$to:Date!){viewer{accounts(filter:{accountTag:$account}){rumPageloadEventsAdaptiveGroups(limit:5000,filter:{siteTag:$site,date_geq:$from,date_leq:$to}){dimensions{date countryName} sum{visits}}}}}`,variables:{account,site,from:iso(cursor),to:iso(end)}})});
      const data=byCountry.ok?await byCountry.json():null,list=data?.data?.viewer?.accounts?.[0]?.rumPageloadEventsAdaptiveGroups;
      if(!data?.errors?.length && Array.isArray(list)){
        for(const row of list){const d=row.dimensions.date,c=row.dimensions.countryName||'XX';(countries[d]||(countries[d]={}))[c]=(countries[d][c]||0)+row.sum.visits;}
      } else countriesOk=false;
    }catch{countriesOk=false;}
  }
  const value={available:true,from:iso(start),days,countries:countriesOk?countries:null};
  snapshot={value,until:Date.now()+300000};
  return value;
};
