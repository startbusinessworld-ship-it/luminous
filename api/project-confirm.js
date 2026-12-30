const {ORDERS} = require('../lib/plans');
const recordPayment = require('../lib/project-payment');

module.exports = async function confirmPayment(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (req.method !== 'GET') return res.status(405).end();
  const id = req.query.session_id, check = req.query.check === '1'; // check: asked again by /resume while it waits
  if (typeof id !== 'string' || !/^cs_(test|live)_[a-zA-Z0-9]+$/.test(id)) return res.status(400).end();
  try {
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.retrieve(id);
    if (!ORDERS.includes(session.metadata?.plan)) return res.status(400).end();
    if (session.payment_status !== 'paid') return check ? res.json({paid:false}) : res.redirect(303, '/resume?pending=1#session=' + id);
    await recordPayment(session, {notify:false});
    const email = session.customer_details?.email || session.customer_email;
    if (check) return res.json({paid:true, email});
    return res.redirect(303, '/resume#email=' + encodeURIComponent(email) + '&session=' + id);
  } catch {
    return check ? res.status(503).end() : res.redirect(303, '/resume?pending=1#session=' + id); // that page keeps trying
  }
};
