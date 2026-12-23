// A Hong Kong formation paid with a Stripe link sent by the team (WhatsApp, e-mail) instead of the site.
// The affiliate is found from ?client_reference_id=CODE on the link, the client's account or their WhatsApp message.
const {createClient} = require('@supabase/supabase-js');
const {historicalLinks} = require('./admin-stripe-history');

const LINKS = new Set([...historicalLinks, 'https://buy.stripe.com/7sYeVcb6W2fUf5GeY133W0a']); // + the French copy

module.exports = async function paymentLinkReferral(stripe, session) {
  if (!session.livemode || !session.payment_link) return;
  // The Stripe account also sells other services: only the Hong Kong formation links count.
  const link = await stripe.paymentLinks.retrieve(session.payment_link);
  if (!LINKS.has(link.url)) return;
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
    {auth: {persistSession: false, autoRefreshToken: false}});
  await require('./referral').recordPaidReferral(db, session, 'formation-1');
};
