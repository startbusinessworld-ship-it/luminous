import Stripe from 'stripe';
import sendAccountingInvoice from '../lib/accounting-invoice-email.js';
import recordPayment from '../lib/project-payment.js';
import referral from '../lib/referral.js';
import yearly from '../lib/yearly.js';
import paymentLinkReferral from '../lib/payment-link-referral.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const config = { api: { bodyParser: false } };

async function buffer(readable) {
  const chunks = [];
  for await (const chunk of readable) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const sig = req.headers['stripe-signature'];
  const buf = await buffer(req);

  let event;
  try {
    event = stripe.webhooks.constructEvent(buf, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature error:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'invoice.paid') {
    try { await sendAccountingInvoice(stripe,event.data.object); }
    catch { return res.status(503).json({received:false}); }
    try { await referral.recordAccountingReferral(stripe,event.data.object); }
    catch (error) { console.error('Accounting referral not recorded', event.data.object.id, error?.message); return res.status(503).json({received:false}); }
    // A new year of an offer, paid automatically.
    try { await yearly.recordRenewal(stripe,event.data.object); }
    catch (error) { console.error('Yearly renewal not recorded', event.data.object.id, error?.message); return res.status(503).json({received:false}); }
    return res.json({received:true});
  }
  const session = event.data.object;
  const checkoutPaid = ['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event.type)
    && session.payment_status === 'paid';
  if (checkoutPaid && require('../lib/plans').ORDERS.includes(session.metadata?.plan)) {
    try {
      await recordPayment(session);
    } catch {
      return res.status(503).json({received: false});
    }
  } else if (checkoutPaid) {
    console.info('Stripe checkout paid', session.id);
    try { await paymentLinkReferral(stripe, session); }
    catch (error) {
      console.error('Referral not recorded', session.id, error?.message);
      return res.status(503).json({received: false});
    }
  }

  res.status(200).json({ received: true });
}
