// POST /api/webhooks/stripe — synchronise les commandes après paiement
// À configurer dans le dashboard Stripe : endpoint = /api/webhooks/stripe
//
// Fiabilité :
//  - Vérification de signature (constructEvent) : seuls les événements Stripe sont acceptés.
//  - Idempotence : chaque événement est enregistré dans WebhookEvent ; un événement
//    déjà traité renvoie simplement "recu" (Stripe peut renvoyer le même événement).
//  - Événements gérés : checkout.session.completed (payée), payment_intent.payment_failed
//    (échec signalé à l'espace client), charge.refunded (remboursement).
//  - Si le webhook n'arrive jamais, le job de réconciliation
//    (/api/paiement/reconciliation) interroge l'API Stripe pour rattraper le retard.
import { NextResponse } from 'next/server';
import { OrderStatus } from '@prisma/client';
import type Stripe from 'stripe';
import { prisma } from '@/lib/prisma';
import { stripe } from '@/lib/stripe';
import { emailPaiementConfirme } from '@/lib/email';

export async function POST(req: Request) {
  const signature = req.headers.get('stripe-signature');
  if (!signature) return NextResponse.json({ erreur: 'Signature manquante.' }, { status: 400 });

  const payload = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, process.env.STRIPE_WEBHOOK_SECRET ?? '');
  } catch {
    return NextResponse.json({ erreur: 'Signature invalide.' }, { status: 400 });
  }

  // Idempotence : événement déjà traité → accusé de réception sans retraitement
  const dejaTraite = await prisma.webhookEvent.findUnique({ where: { id: event.id } });
  if (dejaTraite) return NextResponse.json({ recu: true, dejaTraite: true });

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const orderId = session.metadata?.orderId;
        if (orderId && session.payment_status === 'paid') {
          const commande = await prisma.order.findUnique({
            where: { id: orderId },
            include: { items: { include: { product: true } }, user: true },
          });
          if (commande && commande.status !== OrderStatus.PAYEE) {
            await prisma.order.update({ where: { id: orderId }, data: { status: OrderStatus.PAYEE } });
            await emailPaiementConfirme(commande.user.email, commande);
          }
        }
        break;
      }
      case 'payment_intent.payment_failed': {
        const intent = event.data.object as Stripe.PaymentIntent;
        const orderId = intent.metadata?.orderId;
        if (orderId) {
          // Le paiement a échoué : on repasse en attente pour permettre une nouvelle tentative
          await prisma.order.updateMany({
            where: { id: orderId, status: { not: OrderStatus.PAYEE } },
            data: { status: OrderStatus.EN_ATTENTE_PAIEMENT },
          });
        }
        break;
      }
      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge;
        const sessionId = typeof charge.payment_intent === 'string'
          ? charge.payment_intent
          : charge.payment_intent?.id;
        if (sessionId) {
          const commande = await prisma.order.findFirst({ where: { stripeSessionId: sessionId } });
          if (commande) {
            await prisma.order.update({ where: { id: commande.id }, data: { status: OrderStatus.ANNULEE } });
          }
        }
        break;
      }
    }

    await prisma.webhookEvent.create({ data: { id: event.id, type: event.type } });
  } catch (erreur) {
    // Erreur côté base : Stripe renverra l'événement (retry) grâce à l'absence d'accusé
    console.error('[webhook:stripe:echec]', erreur);
    return NextResponse.json({ erreur: 'Traitement impossible, réessayez.' }, { status: 500 });
  }

  return NextResponse.json({ recu: true });
}
