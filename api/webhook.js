import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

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

  const session = event.data.object;
  const checkoutPaid = ['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event.type)
    && session.payment_status === 'paid';
  if (checkoutPaid && ['formation-1', 'formation-2', 'renewal'].includes(session.metadata?.plan)) {
    const meta = session.metadata;
    try {
      const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
      const {error} = await db.from('project_payments').upsert({
        stripe_session_id: session.id,
        stripe_subscription_id: session.subscription || null,
        email: session.customer_details?.email || session.customer_email,
        plan: meta.plan,
        activity: meta.activity,
        registered_office: meta.registered_office || null,
        company_name: session.custom_fields?.find(field => field.key === 'company_name')?.text?.value || null,
        accounting: meta.bookkeeping,
        amount_paid: session.amount_total,
        currency: session.currency,
        live_mode: event.livemode
      }, {onConflict: 'stripe_session_id', ignoreDuplicates: true});
      if (error) throw error;
    } catch {
      return res.status(503).json({received: false});
    }
  } else if (checkoutPaid) {
    console.info('Stripe checkout paid', session.id);
  }

  res.status(200).json({ received: true });
}
