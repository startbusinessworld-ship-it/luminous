const recordPayment = require('../lib/project-payment');

module.exports = async function confirmPayment(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (req.method !== 'GET') return res.status(405).end();
  const id = req.query.session_id;
  if (typeof id !== 'string' || !/^cs_(test|live)_[a-zA-Z0-9]+$/.test(id)) return res.status(400).end();
  try {
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.retrieve(id);
    if (!['formation-1', 'formation-2', 'renewal'].includes(session.metadata?.plan)) return res.status(400).end();
    if (session.payment_status !== 'paid') return res.redirect(303, '/resume?pending=1');
    await recordPayment(session, {notify:false});
    const email = session.customer_details?.email || session.customer_email;
    return res.redirect(303, '/resume#email=' + encodeURIComponent(email));
  } catch {
    return res.status(503).send('We could not confirm the payment yet. Refresh this page to try again.');
  }
};
