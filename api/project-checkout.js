const offers = new Map([
  ['formation-1', ['Hong Kong company formation · 1 year',149000,'creation',1]],
  ['formation-2', ['Hong Kong company formation · 2 years',249000,'creation',2]],
  ['renewal', ['Hong Kong company renewal · 1 year',99000,'renewal',1]]
]);
module.exports = async function handler(req,res) {
  if (req.method !== 'POST') return res.status(405).end();
  const {plan,email,activity}=req.body || {};
  const offer=offers.get(plan);
  if (!offer || typeof email !== 'string' || email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof activity !== 'string' || !activity.trim() || activity.length>400) return res.status(400).json({error:'Invalid application'});
  const [name,amount,type,years]=offer;
  const base='https://www.luminoscorp.com';
  const article=type==='renewal'?'hong-kong-company-renewal':'create-company-hong-kong';
  try {
    const stripe=require('stripe')(process.env.STRIPE_SECRET_KEY);
    const session=await stripe.checkout.sessions.create({
      mode:'payment', customer_email:email, billing_address_collection:'required',
      line_items:[{quantity:1,price_data:{currency:'usd',unit_amount:amount,product_data:{name}}}],
      custom_fields:[{key:'company_name',label:{type:'custom',custom:type==='renewal'?'Registered company name':'Preferred company name'},type:'text'}],
      metadata:{product_type:type,plan,years:String(years),activity:activity.trim()},
      success_url:base+'/login',cancel_url:base+'/articles/'+article+'#offers'
    });
    return res.status(200).json({url:session.url});
  } catch {return res.status(502).json({error:'Checkout unavailable'});}
};
