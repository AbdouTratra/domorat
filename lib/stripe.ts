// Client Stripe — utilisé pour le paiement immédiat et les webhooks
import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? '', {
  apiVersion: '2024-06-20',
});
