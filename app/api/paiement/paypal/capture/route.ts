// GET /api/paiement/paypal/capture?token=<orderId PayPal>
// Le client est redirigé ici par PayPal après avoir approuvé le paiement.
// On capture les fonds puis on marque la commande PAYEE.
import { NextResponse } from 'next/server';
import { OrderStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { capturerCommandePaypal } from '@/lib/paypal';
import { emailPaiementConfirme } from '@/lib/email';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const paypalOrderId = url.searchParams.get('token');
  if (!paypalOrderId) {
    return NextResponse.redirect(new URL('/compte/commandes?paiement=erreur', req.url));
  }

  const commande = await prisma.order.findUnique({ where: { paypalOrderId } });
  if (!commande) {
    return NextResponse.redirect(new URL('/compte/commandes?paiement=erreur', req.url));
  }

  // Idempotence : déjà capturée → simple redirection
  if (commande.status === OrderStatus.PAYEE) {
    return NextResponse.redirect(new URL('/compte/commandes?paiement=ok', req.url));
  }

  const captureOk = await capturerCommandePaypal(paypalOrderId);
  if (!captureOk) {
    return NextResponse.redirect(new URL('/compte/commandes?paiement=erreur', req.url));
  }

  await prisma.order.update({
    where: { id: commande.id },
    data: { status: OrderStatus.PAYEE },
  });

  const confirmee = await prisma.order.findUnique({
    where: { id: commande.id },
    include: { items: { include: { product: true } }, user: true },
  });
  if (confirmee) await emailPaiementConfirme(confirmee.user.email, confirmee);

  return NextResponse.redirect(new URL('/compte/commandes?paiement=ok', req.url));
}
