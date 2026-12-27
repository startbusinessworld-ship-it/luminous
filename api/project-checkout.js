const offers = new Map([
  ['formation-1', ['Hong Kong company formation · 1 year',149000,'creation',1]],
  ['formation-2', ['Hong Kong company formation · 2 years',249000,'creation',2]],
]);
const bookkeepingOffers = new Map([
  ['monthly', ['Up to 30 transactions per month',9900]]
]);
module.exports = async function handler(req,res) {
  if (req.method !== 'POST') return res.status(405).end();
  const {plan,email,activity}=req.body || {};
  if (plan==='renewal') return res.status(200).json({url:require('../renewal-contact')(req.body.lang)});
  const offer=offers.get(plan);
  if (!offer || typeof email !== 'string' || email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof activity !== 'string' || !activity.trim() || activity.length>400) return res.status(400).json({error:'Invalid application'});
  const [name,amount,type,years]=offer;
  const office=req.body.office || 'luminos';
  if (type==='creation' && !['luminos','own'].includes(office)) return res.status(400).json({error:'Invalid registered office'});
  const {bookkeeping='none'}=req.body;
  const monthly=bookkeepingOffers.get(bookkeeping);
  if (bookkeeping!=='none' && (!monthly || type!=='creation')) return res.status(400).json({error:'Invalid accounting plan'});
  const items=[{quantity:1,price_data:{currency:'usd',unit_amount:amount,product_data:{name}}}];
  if (monthly) items.push({quantity:1,price_data:{currency:'usd',unit_amount:monthly[1],recurring:{interval:'month'},product_data:{name:'Monthly accounting · '+monthly[0]}}});
  const referral=await require('../lib/referral').checkoutCode(req.body.ref,req);
  const preview = process.env.VERCEL_ENV === 'preview';
  const secret = process.env.STRIPE_SECRET_KEY || '';
  if (preview && !/^(sk|rk)_test_/.test(secret)) {
    return res.status(503).json({error:'Stripe test mode is required for preview checkout'});
  }
  const base = preview ? 'https://' + process.env.VERCEL_URL : 'https://www.luminoscorp.com';
  const cancelPath='/formation#plans';
  // Stripe page in the language of the site, not of the browser.
  const lang=['en','fr','es','zh'].includes(req.body.lang)?req.body.lang:null;
  const nameLabel={fr:'Nom souhaité pour la société',es:'Nombre deseado para la empresa',zh:'拟用公司名称'}[lang]||'Preferred company name';
  try {
    const stripe=require('stripe')(secret);
    const session=await stripe.checkout.sessions.create({
      mode:monthly?'subscription':'payment', customer_email:email, billing_address_collection:'required',
      line_items:items, locale:lang||'auto',
      adaptive_pricing:{enabled:false},
      ...(monthly ? {subscription_data:{metadata:{bookkeeping,formation_plan:plan,...(referral?{referral_code:referral}:{})}}} : {}),
      custom_fields:[{key:'company_name',label:{type:'custom',custom:nameLabel},type:'text'}],
      metadata:{luminos_invoice:"v1",...(referral?{referral_code:referral}:{}),acquisition_source:require("../lib/marketing-channels").channel(req.body.source),product_type:type,plan,years:String(years),activity:activity.trim(),bookkeeping,...(type==='creation'?{registered_office:office}:{})},
      success_url:base+'/api/project-confirm?session_id={CHECKOUT_SESSION_ID}',cancel_url:base+cancelPath
    });
    if (session.livemode) {
      try { await require('../lib/application-reminders').checkoutStarted(email,session); }
      catch { console.error('Checkout reminder update failed'); }
    }
    return res.status(200).json({url:session.url});
  } catch {return res.status(502).json({error:'Checkout unavailable'});}
};
