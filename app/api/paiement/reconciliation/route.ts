// POST /api/paiement/reconciliation — job de rattrapage des paiements
//
// Si un webhook Stripe n'arrive jamais (timeout, mauvaise URL, panne), les commandes
// restent EN_ATTENTE_PAIEMENT alors que le client a été débité. Ce job interroge les
// API Stripe et PayPal pour rattraper le retard. À planifier toutes les 15 minutes
// (Render Cron Job, Vercel Cron, cron serveur) avec l'en-tête :
//   x-api-secret: <ADMIN_API_SECRET>
import { NextResponse } from 'next/server';
import { OrderStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { stripe } from '@/lib/stripe';
import { statutCommandePaypal } from '@/lib/paypal';
import { emailPaiementConfirme } from '@/lib/email';

const DELAI_MINUTES = 15; // on ne vérifie que les commandes ouvertes depuis plus de 15 min

/** Restaure le stock d'une commande annulée (les produits réservés sont relâchés). */
async function restocker(commandeId: string) {
  const items = await prisma.orderItem.findMany({ where: { orderId: commandeId } });
  for (const item of items) {
    await prisma.product.update({
      where: { id: item.productId },
      data: { stock: { increment: item.quantity } },
    });
  }
}

export async function POST(req: Request) {
  const secret = process.env.ADMIN_API_SECRET;
  if (!secret || req.headers.get('x-api-secret') !== secret) {
    return NextResponse.json({ erreur: 'Non autorisé.' }, { status: 401 });
  }

  const limite = new Date(Date.now() - DELAI_MINUTES * 60 * 1000);
  const enAttente = await prisma.order.findMany({
    where: {
      status: OrderStatus.EN_ATTENTE_PAIEMENT,
      createdAt: { lt: limite },
      OR: [{ stripeSessionId: { not: null } }, { paypalOrderId: { not: null } }],
    },
    include: { items: { include: { product: true } }, user: true },
    take: 100,
  });

  let payees = 0;
  let annulees = 0;

  for (const commande of enAttente) {
    try {
      // ----- Stripe : la session est-elle réellement payée ? -----
      if (commande.stripeSessionId) {
        const session = await stripe.checkout.sessions.retrieve(commande.stripeSessionId);
        if (session.payment_status === 'paid') {
          await prisma.order.update({ where: { id: commande.id }, data: { status: OrderStatus.PAYEE } });
          await emailPaiementConfirme(commande.user.email, commande);
          payees++;
          continue;
        }
        // Session expirée sans paiement → annulation + remise en stock
        if (session.status === 'expired') {
          await prisma.order.update({ where: { id: commande.id }, data: { status: OrderStatus.ANNULEE } });
          await restocker(commande.id);
          annulees++;
          continue;
        }
      }

      // ----- PayPal : la commande a-t-elle été capturée ailleurs ? -----
      if (commande.paypalOrderId) {
        const statut = await statutCommandePaypal(commande.paypalOrderId);
        if (statut === 'COMPLETED') {
          await prisma.order.update({ where: { id: commande.id }, data: { status: OrderStatus.PAYEE } });
          await emailPaiementConfirme(commande.user.email, commande);
          payees++;
        } else if (statut === 'VOIDED') {
          await prisma.order.update({ where: { id: commande.id }, data: { status: OrderStatus.ANNULEE } });
          await restocker(commande.id);
          annulees++;
        }
      }
    } catch (erreur) {
      console.error(`[reconciliation] échec pour ${commande.reference}`, erreur);
    }
  }

  return NextResponse.json({ verifiees: enAttente.length, payees, annulees });
}
