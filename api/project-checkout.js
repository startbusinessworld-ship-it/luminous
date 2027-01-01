const {PLANS,checkout}=require('../lib/plans');
module.exports = async function handler(req,res) {
  if (req.method !== 'POST') return res.status(405).end();
  const {plan,email,activity='Website'}=req.body || {}; // asked after the payment, see lib/client-info.js
  if (plan==='renewal') return res.status(200).json({url:require('../renewal-contact')(req.body.lang)});
  const offer=Object.hasOwn(PLANS,plan) && PLANS[plan];
  if (!offer || typeof email !== 'string' || email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof activity !== 'string' || !activity.trim() || activity.length>400) return res.status(400).json({error:'Invalid application'});
  const office=req.body.office || 'luminos';
  if (!['luminos','own'].includes(office)) return res.status(400).json({error:'Invalid registered office'});
  // Asked by a page opened before the monthly accounting was removed: never charge something else than what it shows.
  if (req.body.bookkeeping && req.body.bookkeeping!=='none') return res.status(400).json({error:'Invalid accounting plan'});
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
      ...checkout(plan,lang,offer.name,{...(referral?{referral_code:referral}:{}),acquisition_source:require("../lib/marketing-channels").channel(req.body.source),product_type:'creation',plan,activity:activity.trim(),registered_office:office}),
      customer_email:email, billing_address_collection:'required',
      locale:lang||'auto',
      adaptive_pricing:{enabled:false},
      custom_fields:[{key:'company_name',label:{type:'custom',custom:nameLabel},type:'text'}],
      success_url:base+'/api/project-confirm?session_id={CHECKOUT_SESSION_ID}',cancel_url:base+cancelPath
    });
    if (session.livemode) {
      try { await require('../lib/application-reminders').checkoutStarted(email,session); }
      catch { console.error('Checkout reminder update failed'); }
    }
    return res.status(200).json({url:session.url});
  } catch {return res.status(502).json({error:'Checkout unavailable'});}
};
