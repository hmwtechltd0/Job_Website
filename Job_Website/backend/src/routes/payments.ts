import express from 'express';
import Stripe from 'stripe';
import bodyParser from 'body-parser';
import pool from '../db';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET || '', { apiVersion: '2022-11-15' });

router.post('/create-checkout-session', async (req, res) => {
  const { priceId, successUrl, cancelUrl, userId } = req.body;
  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: { userId: userId || '' }
    });
    // store a pending payment record
    await pool.query('INSERT INTO payments (user_id, stripe_session_id, amount_cents, currency, status) VALUES ($1,$2,$3,$4,$5)', [userId || null, session.id, null, 'usd', 'pending']);
    res.json({ url: session.url });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// webhook endpoint (run with raw body)
router.post('/webhook', bodyParser.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'] as string | undefined;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret || !sig) return res.status(400).send('missing signature');
  try {
    const event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    console.log('stripe webhook event', event.type);
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const sessionId = session.id;
      const amount = session.amount_total || null;
      const userId = session.metadata?.userId || null;
      await pool.query('UPDATE payments SET status=$1, amount_cents=$2 WHERE stripe_session_id=$3', ['completed', amount, sessionId]);
      // optional: notify user via Socket.IO
    }
    res.json({ received: true });
  } catch (err: any) {
    console.error('err', err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
});

export default router;
