// POST /api/commandes — création d'une commande avec choix du mode de paiement
//
// Mode 1 (STRIPE)  : création d'une session Stripe Checkout, le client paie tout de suite.
// Mode 2 (INVOICE) : "Paiement après facture" — réservé aux clients dont le compte
//                    `isTrustedForInvoice` est vrai (identité vérifiée / Pro / fidèle).
//                    → Option "Stockage en entrepôt" possible : les produits sont
//                      réservés en entrepôt, la facture est émise avec une échéance
//                      à 30 jours, et rien n'est débité immédiatement.

import { NextResponse } from 'next/server';
import { PaymentMethod, OrderStatus, Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { stripe } from '@/lib/stripe';
import { utilisateurCourant } from '@/lib/auth';
import { dateEcheanceFacture } from '@/lib/constants';

interface LigneCommande {
  productId: string;
  quantity: number;
}

export async function POST(req: Request) {
  const user = await utilisateurCourant();
  if (!user) {
    return NextResponse.json({ erreur: 'Connectez-vous pour passer commande.' }, { status: 401 });
  }

  const body = (await req.json()) as {
    items: LigneCommande[];
    paymentMethod: PaymentMethod;
    storageRequested?: boolean;
    adresseLivraison?: string;
  };

  const { items, paymentMethod } = body;
  if (!items?.length || !['STRIPE', 'INVOICE'].includes(paymentMethod)) {
    return NextResponse.json({ erreur: 'Articles et mode de paiement requis.' }, { status: 400 });
  }

  // ----- 1. Vérification du stock et calcul du total côté serveur -----
  // (jamais de confiance au prix envoyé par le client)
  const ids = items.map((i) => i.productId);
  const produits = await prisma.product.findMany({ where: { id: { in: ids } } });
  const parId = new Map(produits.map((p) => [p.id, p]));

  let total = new Prisma.Decimal(0);
  for (const ligne of items) {
    const produit = parId.get(ligne.productId);
    if (!produit) {
      return NextResponse.json({ erreur: `Produit inconnu : ${ligne.productId}` }, { status: 400 });
    }
    if (produit.stock < ligne.quantity) {
      return NextResponse.json(
        { erreur: `Stock insuffisant pour "${produit.nom}" (${produit.stock} restant).` },
        { status: 409 }
      );
    }
    total = total.add(produit.prix.mul(ligne.quantity));
  }

  const adresseLivraison =
    body.adresseLivraison ??
    [user.adresse, user.ville, user.codePostal, user.pays].filter(Boolean).join(', ');
  if (!adresseLivraison) {
    return NextResponse.json({ erreur: 'Adresse de livraison requise.' }, { status: 400 });
  }

  // ----- 2. Paiement après facture : vérification d'éligibilité -----
  if (paymentMethod === PaymentMethod.INVOICE && !user.isTrustedForInvoice) {
    return NextResponse.json(
      {
        erreur:
          "Le paiement après facture est réservé aux clients ayant validé leur identité ou disposant d'un compte Pro/Fidèle.",
      },
      { status: 403 }
    );
  }

  // ----- 3. Création de la commande + réservation du stock (transaction) -----
  const commande = await prisma.$transaction(async (tx) => {
    const cmd = await tx.order.create({
      data: {
        userId: user.id,
        total,
        paymentMethod,
        storageRequested: paymentMethod === PaymentMethod.INVOICE && !!body.storageRequested,
        // Facture à 30 jours si paiement après facture
        invoiceDueDate: paymentMethod === PaymentMethod.INVOICE ? dateEcheanceFacture(30) : null,
        status:
          paymentMethod === PaymentMethod.INVOICE
            ? body.storageRequested
              ? OrderStatus.EN_STOCKAGE   // réservé en entrepôt, facture émise
              : OrderStatus.FACTURE_EMISE // facture émise, expédition directe
            : OrderStatus.EN_ATTENTE_PAIEMENT,
        adresseLivraison,
        items: {
          create: items.map((ligne) => ({
            productId: ligne.productId,
            quantity: ligne.quantity,
            prixUnitaire: parId.get(ligne.productId)!.prix,
          })),
        },
      },
      include: { items: { include: { product: true } } },
    });

    // Décrémente le stock (le stockage en entrepôt réserve aussi le stock)
    for (const ligne of items) {
      await tx.product.update({
        where: { id: ligne.productId },
        data: { stock: { decrement: ligne.quantity } },
      });
    }
    return cmd;
  });

  // ----- 4a. Stripe : ouverture de la session de paiement -----
  if (paymentMethod === PaymentMethod.STRIPE) {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: user.email,
      line_items: commande.items.map((item) => ({
        price_data: {
          currency: 'eur',
          product_data: { name: item.product.nom },
          unit_amount: Math.round(parseFloat(String(item.prixUnitaire)) * 100),
        },
        quantity: item.quantity,
      })),
      metadata: { orderId: commande.id },
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/compte/commandes?paiement=ok`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/compte/commandes?paiement=annule`,
    });

    await prisma.order.update({
      where: { id: commande.id },
      data: { stripeSessionId: session.id },
    });

    return NextResponse.json({ urlPaiement: session.url, commandeId: commande.id }, { status: 201 });
  }

  // ----- 4b. Facture : commande enregistrée, facture émise avec échéance -----
  return NextResponse.json(
    {
      commandeId: commande.id,
      reference: commande.reference,
      status: commande.status,
      storageRequested: commande.storageRequested,
      invoiceDueDate: commande.invoiceDueDate,
      message: commande.storageRequested
        ? 'Produits réservés en entrepôt. Votre facture est émise, payable sous 30 jours.'
        : 'Facture émise. Paiement à 30 jours, expédition dès réception des fonds.',
    },
    { status: 201 }
  );
}
