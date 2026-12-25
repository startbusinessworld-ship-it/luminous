export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { type } = req.body || {};
  if (type === 'renewal') return res.status(200).json({url:'https://wa.me/85266455426?text=Bonjour%20Luminos%2C%20je%20souhaite%20renouveler%20ma%20soci%C3%A9t%C3%A9%20%C3%A0%20Hong%20Kong.%20Comment%20%C3%A7a%20se%20passe%20et%20que%20comprend%20le%20renouvellement%20%3F'});
  if (type !== 'creation') return res.status(400).json({error:'Invalid product type'});

  const products = {
    creation: {
      name: 'Création de société à Hong Kong',
      description: 'Enregistrement officiel, statuts, adresse légale 1 an, ouverture compte bancaire, dashboard client',
      amount: 149000, // $1,490.00 in cents
    },
  };

  const product = products[type];
  if (!product) {
    return res.status(400).json({ error: 'Invalid product type' });
  }

  try {
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: product.name,
              description: product.description,
              images: ['https://luminous.hk/logo.png'], // update with your real domain
            },
            unit_amount: product.amount,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${req.headers.origin}/success?session_id={CHECKOUT_SESSION_ID}&type=${type}`,
      cancel_url: `${req.headers.origin}/#pricing`,
      billing_address_collection: 'required',
      custom_fields: [
        {
          key: 'company_name',
          label: { type: 'custom', custom: 'Nom souhaité pour la société' },
          type: 'text',
          optional: false,
        },
      ],
      metadata: {
        product_type: type,
      },
    });

    res.status(200).json({ url: session.url });
  } catch (err) {
    console.error('Stripe error:', err);
    res.status(500).json({ error: err.message });
  }
}
