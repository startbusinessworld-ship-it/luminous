// Every monthly accounting invoice. The first one sold with a formation is left out: that checkout already receives the application email.
module.exports = async function sendAccountingInvoice(stripe, invoice) {
  if (!invoice.livemode || invoice.status !== 'paid' || invoice.amount_paid <= 0 ||
      !['subscription_cycle','subscription_create'].includes(invoice.billing_reason)) return;
  const subscriptionId = invoice.subscription || invoice.parent?.subscription_details?.subscription;
  if (!subscriptionId) return;
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const meta = subscription.metadata || {};
  const alone = meta.kind === 'accounting'; // taken in the client space
  if (meta.bookkeeping !== 'monthly' || !(alone || ['formation-1','formation-2'].includes(meta.formation_plan))) return;
  if (invoice.billing_reason === 'subscription_create' && !alone) return;
  const url = invoice.invoice_pdf;
  if (!invoice.customer_email || !url) throw Error('Missing monthly invoice delivery details');
  const response = await fetch('https://api.resend.com/emails', {
    method:'POST',signal:AbortSignal.timeout(10000),
    headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'accounting-invoice-'+invoice.id},
    body:JSON.stringify({from:process.env.MAIL_FROM || 'Luminos <confirmations@luminoscorp.com>',
      to:invoice.customer_email,reply_to:'contact.winchine@gmail.com',
      subject:'Payment received — your Luminos monthly accounting invoice',
      text:'Your monthly accounting payment is confirmed.\n\nDownload your invoice: '+url+'\n\nYour invoices are also available under Documents in your Luminos dashboard.'})
  });
  if (!response.ok) throw Error('Monthly invoice email was not accepted');
};
