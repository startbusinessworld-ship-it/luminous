const {createHash,createHmac,timingSafeEqual} = require('node:crypto');
const issuer = 'Hong Kong WinChine Limited';
const issuerAddress = 'Unit 04–05, 16/F, The Broadway, 54–62 Lockhart Road, Wan Chai, Hong Kong';
const origin = 'https://www.luminoscorp.com';

function number(id) {
  return 'LUM-' + createHash('sha256').update(id).digest('hex').slice(0,20).toUpperCase();
}
function sign(id) {
  return createHmac('sha256',process.env.SUPABASE_SERVICE_ROLE_KEY).update('luminos/invoice/v1/'+id).digest('hex');
}
function link(id) {
  return origin+'/api/project-access?invoice='+encodeURIComponent(id)+'&signature='+sign(id);
}
function money(amount,currency) {
  const format = new Intl.NumberFormat('en-GB',{style:'currency',currency:currency.toUpperCase(),currencyDisplay:'code'});
  return format.format(amount / 10**format.resolvedOptions().maximumFractionDigits);
}
async function render(session,items,paidAt) {
  const currency = session.currency;
  const buyer = session.customer_details;
  const address = buyer.address || {};
  const date = new Date(paidAt*1000);
  const entries = items.map(item=>[item.description || 'Company services',String(item.quantity ?? 1),money(item.amount_total,currency)]);
  const total = money(session.amount_total,currency);
  const content = [
    {text:'Luminos',fontSize:30,bold:true,color:'#14233b'},
    issuer,issuerAddress,
    {text:'Paid invoice',fontSize:21,bold:true,color:'#a51535',margin:[0,28,0,6]},
    number(session.id),'Paid on '+date.toISOString().slice(0,10),
    {text:'Billed to',bold:true,margin:[0,20,0,4]},
    ...[buyer.name,buyer.email,address.line1,address.line2,[address.city,address.state,address.postal_code,address.country].filter(Boolean).join(', ')].filter(Boolean),
    {margin:[0,20,0,10],table:{headerRows:1,widths:['*','auto','auto'],body:[['Service','Qty','Amount'],...entries]},layout:'lightHorizontalLines'},
    {text:'Total paid: '+total,bold:true,alignment:'right'}
  ];
  const pdf = require('pdfmake/build/pdfmake');
  pdf.addVirtualFileSystem(require('pdfmake/build/vfs_fonts'));
  return new Promise((resolve,reject)=>{
    try {pdf.createPdf({info:{title:number(session.id),author:issuer},content}).getBuffer(resolve);} catch(error){reject(error);}
  });
}
async function download(req,res) {
  const id=req.query.invoice, sig=req.query.signature;
  if (typeof id!=='string' || !/^cs_live_[A-Za-z0-9]+$/.test(id) || typeof sig!=='string' || !/^[0-9a-f]{64}$/.test(sig) ||
      !timingSafeEqual(Buffer.from(sig,'hex'),Buffer.from(sign(id),'hex'))) return res.status(404).end();
  try {
    const stripe=require('stripe')(process.env.STRIPE_SECRET_KEY);
    const session=await stripe.checkout.sessions.retrieve(id,{expand:['payment_link','payment_intent.latest_charge']});
    if (!session.livemode || session.payment_status!=='paid' || session.mode!=='payment' || session.invoice || session.metadata?.luminos_invoice !== 'v1') return res.status(404).end();
    const items=[];
    for await(const item of stripe.checkout.sessions.listLineItems(id,{limit:100})) items.push(item);
    const charge=session.payment_intent?.latest_charge;
    if(!charge?.paid) return res.status(409).end();
    const pdf=await render(session,items,charge.created);
    res.setHeader('Content-Type','application/pdf');
    res.setHeader('Content-Disposition','attachment; filename="'+number(id)+'.pdf"');
    res.setHeader('Referrer-Policy','no-referrer');
    return res.end(pdf);
  } catch {return res.status(503).end();}
}
module.exports={number,link,download,render};
