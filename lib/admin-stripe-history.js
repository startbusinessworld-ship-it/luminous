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
    || require('./plans').ORDERS.includes(session.metadata?.plan));
}
let cached, pending;
// Orders given back in full. Stripe still says "paid" on their checkout.
async function markRefunded(stripe, payments, intents, client) {
  const back=new Map(), add=r=>{if(r.status!=='failed'&&r.status!=='canceled')back.set(r.payment_intent,(back.get(r.payment_intent)||0)+r.amount);};
  try {
    if(client) { for(const id of intents.values()) for await(const r of stripe.refunds.list({payment_intent:id,limit:100})) add(r); }
    else for await(const r of stripe.refunds.list({limit:100})) add(r);
  } catch(error) { console.error('Refunds unavailable',error.message); return false; }
  for(const p of payments) if(back.get(intents.get(p.stripe_session_id))>=p.amount_paid) p.refunded=true;
  return true;
}
// Every completed order, kept five minutes. Abandoned checkouts are left out by Stripe: they are most of the list.
// Read inside a function: awaiting Stripe's list itself gives its first page only, which cannot be looped over.
const readAll = async pages => { const list = []; for await (const s of pages()) list.push(s); return list; };
let orders;
function everyOrder(stripe) {
  if (!orders || orders.until < Date.now()) {
    const kept = {until: Date.now() + 300000, list: readAll(() => stripe.checkout.sessions.list({limit:100,status:'complete',expand:['data.payment_link','data.invoice']}))};
    kept.list.catch(() => { if (orders === kept) orders = null; });
    orders = kept;
  }
  return orders.list;
}
// Products sold by the old payment links. They do not change: kept one hour.
let products;
function oldProducts(stripe) {
  if (!products || products.until < Date.now()) {
    const kept = {until: Date.now() + 3600000, list: (async () => {
      const catalog = new Set();
      for await(const link of stripe.paymentLinks.list({limit:100})){
        if(!historicalLinks.has(link.url)) continue;
        for await(const line of stripe.paymentLinks.listLineItems(link.id,{limit:100})) if(typeof line.price?.product==='string') catalog.add(line.price.product);
      }
      return catalog;
    })()};
    kept.list.catch(() => { if (products === kept) products = null; });
    products = kept;
  }
  return products.list;
}
// `anyCase`: Stripe searches the address exactly as it was typed, so compare every order ourselves.
async function readHistory(client, anyCase) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!/^(sk|rk)_live_/.test(key || '')) throw Error('Live Stripe access required');
  const stripe = new Stripe(key,{maxNetworkRetries:1,timeout:10000});
  const payments=[], intents=new Map();
  const unresolved = [];
  const audit={paidCheckouts:0,unmatchedCheckouts:0,missingEmail:0};
  const [catalog, sessions] = await Promise.all([oldProducts(stripe), client && !anyCase ? readAll(() => stripe.checkout.sessions.list({limit:100,expand:['data.payment_link','data.invoice'],customer_details:{email:client}})) : everyOrder(stripe)]);
  for (const s of sessions){
    if(anyCase && (s.customer_details?.email || s.customer_email || '').trim().toLowerCase()!==client) continue;
    if(!s.livemode || s.payment_status!=='paid' || !(s.amount_total>0))continue;
    audit.paidCheckouts++;
    // What an order without a plan was for. The old payment links only sell a Hong Kong formation.
    let kind=historicalLinks.has(s.payment_link?.url)?'formation-1':null;
    if(!isSiteOrder(s)){
      let match=false;
      const categories=new Set();
      for await (const line of stripe.checkout.sessions.listLineItems(s.id,{limit:100})){
        if(catalog.has(line.price?.product)){match=true;kind='formation-1';}
        const title=(line.description||'').toLowerCase();
        if(/hong kong|hong-kong|香港/.test(title) && /company|formation|incorporation|société|renewal|renouvellement|company secretary|注册/.test(title))match=true;
        if(/renewal|renouvellement|renovaci|annual review|update company|续期/.test(title))kind='renewal';
        else if(!kind && /formation|incorporation|création|creation|注册/.test(title.normalize('NFC')))kind='formation-1';
        for(const word of ['visa','accounting','consultation','formation','renewal','bank','company','hong kong','luminos','test']) if(title.includes(word))categories.add(word);
      }
      if(!match){audit.unmatchedCheckouts++;unresolved.push([...categories]);continue;}
    }
    const email=(s.customer_details?.email || s.customer_email || '').trim().toLowerCase();
    if(!email){audit.missingEmail++;continue;}
    const intent=s.payment_intent || s.invoice?.payment_intent; // an offer paid every year is an invoice
    if(typeof intent==='string') intents.set(s.id,intent);
    payments.push({stripe_session_id:s.id,acquisition_source:s.metadata?.acquisition_source,email,recorded_at:new Date(s.created*1000).toISOString(),amount_paid:s.amount_total,currency:s.currency,plan:s.metadata?.plan||null,kind,country:s.customer_details?.address?.country||null,
      company_name:s.custom_fields?.find(f=>f.key==='company_name')?.text?.value || null,historical:true});
  }
  audit.refundsRead=await markRefunded(stripe,payments,intents,client);
  audit.unmatchedProductCategories=unresolved;
  return {payments,audit};
}
// With an email address: only this client's orders, read directly.
module.exports = async function history(client, anyCase){
  if(client) return readHistory(anyCase ? client.trim().toLowerCase() : client, anyCase);
  if(cached && cached.until>Date.now()) return cached.value;
  if(!pending) pending=readHistory().then(value=>{cached={value,until:Date.now()+300000};return value;}).finally(()=>{pending=null;});
  return pending;
};
module.exports.historicalLinks = historicalLinks;
