// POST /api/commandes — création d'une commande avec choix du mode de paiement
//
// Mode 1 (STRIPE)       : session Stripe Checkout, paiement immédiat par carte.
// Mode 2 (PAYPAL)       : commande PayPal, paiement immédiat via compte PayPal.
// Mode 3 (BANK_TRANSFER): facture envoyée au client (IBAN/BIC + référence de commande).
//                         AUCUN délai imposé : la commande reste EN_ATTENTE_PAIEMENT
//                         jusqu'à réception et validation du virement.
//
// Option (tous modes)   : stockage en entrepôt — produits réservés, frais calculés
//                         au m³/mois et ajoutés au total.
//
// La réduction volume est RECALCULÉE côté serveur à partir du nombre d'articles
// DIFFÉRENTS (3 → −5 %, 5 → −10 %, 10 → −15 %, 20 → −20 %) : jamais de confiance
// aux montants envoyés par le client.

import { NextResponse } from 'next/server';
import { PaymentMethod, OrderStatus, InvoiceStatus, Prisma } from '@prisma/client';
import type Stripe from 'stripe';
import { prisma } from '@/lib/prisma';
import { stripe } from '@/lib/stripe';
import { creerCommandePaypal } from '@/lib/paypal';
import { utilisateurCourant } from '@/lib/auth';
import { emailFactureVirement } from '@/lib/email';
import {
  remisePourArticlesDistincts,
  remisePalierPrixPct,
  REMISE_FIDELITE_PCT,
  fraisStockage,
  coordonneesBancaires,
} from '@/lib/constants';

interface LigneCommande {
  productId: string;
  quantity: number;
}

const MODES_VALIDES: PaymentMethod[] = [
  PaymentMethod.STRIPE,
  PaymentMethod.PAYPAL,
  PaymentMethod.BANK_TRANSFER,
];

export async function POST(req: Request) {
  const user = await utilisateurCourant();
  if (!user) {
    return NextResponse.json({ erreur: 'Connectez-vous pour passer commande.' }, { status: 401 });
  }

  const body = (await req.json()) as {
    items: LigneCommande[];
    paymentMethod: PaymentMethod;
    storageRequested?: boolean;
    storageMonths?: number;
    adresseLivraison?: string;
  };

  const { items, paymentMethod } = body;
  if (!items?.length || !MODES_VALIDES.includes(paymentMethod)) {
    return NextResponse.json(
      { erreur: 'Articles et mode de paiement valide requis (STRIPE, PAYPAL ou BANK_TRANSFER).' },
      { status: 400 }
    );
  }

  const stockageDemande = !!body.storageRequested;
  const moisStockage = stockageDemande
    ? Math.min(Math.max(parseInt(String(body.storageMonths ?? 1), 10) || 1, 1), 12)
    : null;

  // ----- 1. Vérification du stock et calculs côté serveur -----
  const ids = items.map((i) => i.productId);
  const produits = await prisma.product.findMany({ where: { id: { in: ids } } });
  const parId = new Map(produits.map((p) => [p.id, p]));

  let sousTotal = new Prisma.Decimal(0);
  let nbArticlesTotal = 0;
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
    sousTotal = sousTotal.add(produit.prix.mul(ligne.quantity));
    nbArticlesTotal += ligne.quantity;
  }

  // ----- 2. Réduction volume (articles DIFFÉRENTS = nombre de lignes) -----
  const remisePct = remisePourArticlesDistincts(items.length);
  let remiseMontant = sousTotal.mul(remisePct).div(100);

  // ----- 2b. Réduction par montant : −5 % dès 200 €, −20 % dès 999 € (livraison incluse) -----
  const totalApresVolume = sousTotal.sub(remiseMontant);
  const pctPalierPrix = remisePalierPrixPct(parseFloat(String(totalApresVolume)));

  // ----- 2c. Fidélité : 1 badge consommé = −5 %, 1 badge gagné par commande -----
  const badgeUtilise = user.badgesFidelite > 0;
  const pctFidelite = badgeUtilise ? REMISE_FIDELITE_PCT : 0;

  // Réduction totale (volume + palier de prix + fidélité), recalculée sur le sous-total
  const remisePctTotale = remisePct + pctPalierPrix + pctFidelite;
  remiseMontant = sousTotal.mul(remisePctTotale).div(100);

  // ----- 3. Frais de stockage en entrepôt (€/mois par m³) -----
  const frais = stockageDemande && moisStockage ? fraisStockage(nbArticlesTotal, moisStockage) : 0;

  const total = sousTotal.sub(remiseMontant).add(frais);

  const adresseLivraison =
    body.adresseLivraison ??
    [user.adresse, user.ville, user.codePostal, user.pays].filter(Boolean).join(', ');
  if (!adresseLivraison) {
    return NextResponse.json({ erreur: 'Adresse de livraison requise.' }, { status: 400 });
  }

  // ----- 4. Création de la commande + réservation du stock (transaction) -----
  // Statut initial : EN_ATTENTE_PAIEMENT pour Stripe/PayPal (session ouverte) et pour
  // BANK_TRANSFER (facture envoyée, virement pas encore reçu). Pas d'échéance imposée.
  const commande = await prisma.$transaction(async (tx) => {
    // Fidélité : le badge consommé est décrémenté, un nouveau badge est gagné
    await tx.user.update({
      where: { id: user.id },
      data: { badgesFidelite: { increment: badgeUtilise ? 0 : 1 } },
    });

    const cmd = await tx.order.create({
      data: {
        userId: user.id,
        total,
        remisePct,
        remiseMontant,
        fraisStockage: frais,
        paymentMethod,
        storageRequested: stockageDemande,
        storageMonths: moisStockage,
        status: stockageDemande ? OrderStatus.EN_STOCKAGE : OrderStatus.EN_ATTENTE_PAIEMENT,
        adresseLivraison,
        items: {
          create: items.map((ligne) => ({
            productId: ligne.productId,
            quantity: ligne.quantity,
            prixUnitaire: parId.get(ligne.productId)!.prix,
          })),
        },
        // Facture créée immédiatement pour le paiement par virement
        ...(paymentMethod === PaymentMethod.BANK_TRANSFER
          ? {
              invoices: {
                create: {
                  iban: coordonneesBancaires().iban,
                  bic: coordonneesBancaires().bic,
                  reference: '', // rempli ci-dessous avec la référence de commande
                  amount: total,
                  status: InvoiceStatus.PENDING,
                },
              },
            }
          : {}),
      },
      include: { items: { include: { product: true } }, invoices: true },
    });

    // La référence de facture = référence de commande (à indiquer lors du virement)
    if (cmd.invoices[0]) {
      await tx.invoice.update({
        where: { id: cmd.invoices[0].id },
        data: { reference: cmd.reference },
      });
    }

    // Décrémente le stock (le stockage en entrepôt réserve aussi le stock)
    for (const ligne of items) {
      await tx.product.update({
        where: { id: ligne.productId },
        data: { stock: { decrement: ligne.quantity } },
      });
    }

    // Consommation du badge de fidélité (−5 % appliqué sur cette commande)
    if (badgeUtilise) {
      await tx.user.update({
        where: { id: user.id },
        data: { badgesFidelite: { decrement: 1 } },
      });
    }

    return cmd;
  });

  const urlApp = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  // ----- 5a. Stripe : session Checkout avec la réduction en coupon -----
  if (paymentMethod === PaymentMethod.STRIPE) {
    const lignesStripe: Stripe.Checkout.SessionCreateParams.LineItem[] =
      commande.items.map((item) => ({
        price_data: {
          currency: 'eur',
          product_data: { name: item.product.nom },
          unit_amount: Math.round(parseFloat(String(item.prixUnitaire)) * 100),
        },
        quantity: item.quantity,
      }));

    // Frais de stockage facturés comme une ligne distincte
    if (frais > 0) {
      lignesStripe.push({
        price_data: {
          currency: 'eur',
          product_data: { name: `Stockage en entrepôt (${moisStockage} mois)` },
          unit_amount: frais * 100,
        },
        quantity: 1,
      });
    }

    // La réduction totale (volume + grand panier + fidélité) est appliquée
    // via un coupon Stripe à usage unique
    let discounts: { coupon: string }[] | undefined;
    if (remisePctTotale > 0) {
      const coupon = await stripe.coupons.create({
        amount_off: Math.round(parseFloat(String(remiseMontant)) * 100),
        currency: 'eur',
        duration: 'once',
        name: `Réduction −${remisePctTotale} %`,
      });
      discounts = [{ coupon: coupon.id }];
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: user.email,
      line_items: lignesStripe,
      discounts,
      metadata: { orderId: commande.id },
      success_url: `${urlApp}/compte/commandes?paiement=ok`,
      cancel_url: `${urlApp}/compte/commandes?paiement=annule`,
    });

    await prisma.order.update({
      where: { id: commande.id },
      data: { stripeSessionId: session.id },
    });

    return NextResponse.json({ urlPaiement: session.url, commandeId: commande.id }, { status: 201 });
  }

  // ----- 5b. PayPal : commande PayPal, redirection vers l'approbation -----
  if (paymentMethod === PaymentMethod.PAYPAL) {
    const paypal = await creerCommandePaypal({
      montant: parseFloat(String(total)),
      reference: commande.reference,
      orderId: commande.id,
      urlRetour: `${urlApp}/api/paiement/paypal/capture`,
      urlAnnulation: `${urlApp}/compte/commandes?paiement=annule`,
    });

    await prisma.order.update({
      where: { id: commande.id },
      data: { paypalOrderId: paypal.id },
    });

    return NextResponse.json({ urlPaiement: paypal.urlApprobation, commandeId: commande.id }, { status: 201 });
  }

  // ----- 5c. Virement après facture : envoi de la facture par e-mail -----
  // La facture envoyée par e-mail contient les coordonnées bancaires (elles ne sont
  // jamais affichées sur le site public).
  if (paymentMethod === PaymentMethod.BANK_TRANSFER) {
    await emailFactureVirement(user.email, commande);
  }

  return NextResponse.json(
    {
      commandeId: commande.id,
      reference: commande.reference,
      status: commande.status,
      total: parseFloat(String(total)),
      remisePct: remisePctTotale,
      fraisStockage: frais,
      badgeFideliteGagne: true,
      badgeUtilise,
      message:
        'Commande enregistrée. Votre facture vous est envoyée par e-mail ; nos coordonnées bancaires (IBAN/BIC) ' +
        'vous sont communiquées sur demande. ' +
        'Effectuez le virement quand vous le souhaitez : la commande sera préparée et expédiée dès réception des fonds' +
        (stockageDemande ? ', puis conservée en entrepôt comme demandé.' : '.') +
        (badgeUtilise
          ? ' Votre badge de fidélité a été utilisé (−5 %) : un nouveau badge vous est offert pour votre prochaine commande.'
          : ' Un badge de fidélité vous a été offert : −5 % sur une future commande.'),
    },
    { status: 201 }
  );
}
