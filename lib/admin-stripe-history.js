const Stripe = require('stripe');
const historicalLinks = new Set([
  'https://buy.stripe.com/eVq14m3Eu07Mg9K2bf33W04',
  'https://buy.stripe.com/00w4gyej8f2GcXycPT33W05'
]);
const siteHosts = new Set(['www.luminoscorp.com','luminoscorp.com','luminous.hk','www.luminous.hk']);
function isSiteOrder(session) {
  if (historicalLinks.has(session.payment_link?.url)) return true;
  let host;
  try { host = new URL(session.success_url).hostname; } catch { return false; }
  return siteHosts.has(host) && (['creation','renewal'].includes(session.metadata?.product_type)
    || ['formation-1','formation-2','renewal'].includes(session.metadata?.plan));
}
let cached, pending;
async function readHistory() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!/^(sk|rk)_live_/.test(key || '')) throw Error('Live Stripe access required');
  const stripe = new Stripe(key,{maxNetworkRetries:1,timeout:10000});
  const payments=[];
  const audit={paidCheckouts:0,unmatchedCheckouts:0,missingEmail:0};
  for await (const s of stripe.checkout.sessions.list({limit:100,expand:['data.payment_link']})){
    if(!s.livemode || s.payment_status!=='paid' || !(s.amount_total>0))continue;
    audit.paidCheckouts++;
    if(!isSiteOrder(s)){audit.unmatchedCheckouts++;continue;}
    const email=(s.customer_details?.email || s.customer_email || '').trim().toLowerCase();
    if(!email){audit.missingEmail++;continue;}
    payments.push({stripe_session_id:s.id,email,recorded_at:new Date(s.created*1000).toISOString(),
      company_name:s.custom_fields?.find(f=>f.key==='company_name')?.text?.value || null,historical:true});
  }
  return {payments,audit};
}
module.exports = async function history(){
  if(cached && cached.until>Date.now()) return cached.value;
  if(!pending) pending=readHistory().then(value=>{cached={value,until:Date.now()+300000};return value;}).finally(()=>{pending=null;});
  return pending;
};
