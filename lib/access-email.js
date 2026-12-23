const paymentEmail = require('./payment-email');

// Both Stripe's webhook and the browser return can process the same session.
module.exports = async function sendAccessEmail(db, session) {
  if (!session.livemode) return;
  const now = new Date();
  const stale = new Date(now.getTime() - 120000).toISOString();
  const payments = () => db.from('project_payments');
  const {data, error} = await payments().update({access_email_claimed_at:now.toISOString()})
    .eq('stripe_session_id',session.id).is('access_email_sent_at',null)
    .or('access_email_claimed_at.is.null,access_email_claimed_at.lt.' + stale)
    .select('email');
  if (error) throw error;
  if (!data.length) {
    const last = await payments().select('access_email_sent_at').eq('stripe_session_id',session.id).single();
    if (!last.data?.access_email_sent_at) throw new Error('Email delivery in progress');
    return;
  }
  try {
    if (!process.env.RESEND_API_KEY) throw new Error('Email sender is not configured');
    const email = data[0].email;
    const link = await db.auth.admin.generateLink({type:'magiclink', email});
    if (link.error) throw link.error;
    const {hashed_token, email_otp} = link.data.properties;
    const url = 'https://www.luminoscorp.com/resume#token=' + encodeURIComponent(hashed_token) + (session.metadata.renewal_due ? '&tab=renewal' : '');
    if (!hashed_token || !email_otp) throw new Error('Missing verification details');
    const amount = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(session.amount_total/100);
    let invoiceUrl = session.mode === 'payment' && session.metadata?.luminos_invoice === 'v1' ? require('./luminos-invoice').link(session.id) : null;
    if (session.invoice) {
      const invoice = await require('stripe')(process.env.STRIPE_SECRET_KEY).invoices.retrieve(session.invoice);
      invoiceUrl = invoice.status === 'paid' ? invoice.invoice_pdf : null;
    }
    const delivery = await fetch('https://api.resend.com/emails', {
      method:'POST',
      headers:{Authorization:'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type':'application/json'},
      signal:AbortSignal.timeout(10000),
      body:JSON.stringify({
        from:process.env.MAIL_FROM || 'Luminos <confirmations@luminoscorp.com>',
        reply_to:'contact.winchine@gmail.com', to:email,
        ...paymentEmail({plan:session.metadata.plan, amount, url, invoiceUrl, code:email_otp})
      })
    });
    if (!delivery.ok) throw new Error('Payment email was not accepted');
  } catch (error) {
    await payments().update({access_email_claimed_at:null}).eq('stripe_session_id',session.id)
      .eq('access_email_claimed_at',now.toISOString());
    throw error;
  }
  const updated = await payments().update({access_email_sent_at:new Date().toISOString()})
    .eq('stripe_session_id',session.id).eq('access_email_claimed_at',now.toISOString());
  if (updated.error) throw updated.error;
};
