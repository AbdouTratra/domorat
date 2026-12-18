// GET  /api/retours — liste des retours du client connecté
// POST /api/retours — demande de retour produit (génère un bon de retour)
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { utilisateurCourant } from '@/lib/auth';

export async function GET() {
  const user = await utilisateurCourant();
  if (!user) return NextResponse.json({ erreur: 'Non autorisé.' }, { status: 401 });
  const retours = await prisma.returnRequest.findMany({
    where: { userId: user.id },
    include: { order: { include: { items: { include: { product: true } } } } },
    orderBy: { date: 'desc' },
  });
  return NextResponse.json(retours);
}

export async function POST(req: Request) {
  const user = await utilisateurCourant();
  if (!user) return NextResponse.json({ erreur: 'Connectez-vous.' }, { status: 401 });

  const { orderId, reason } = await req.json();
  if (!orderId || !reason) {
    return NextResponse.json({ erreur: 'Commande et motif requis.' }, { status: 400 });
  }
  // La commande doit appartenir au client et être livrée
  const commande = await prisma.order.findFirst({
    where: { id: orderId, userId: user.id },
    include: { items: true },
  });
  if (!commande) return NextResponse.json({ erreur: 'Commande introuvable.' }, { status: 404 });

  const retour = await prisma.returnRequest.create({
    data: { orderId, userId: user.id, reason },
  });
  return NextResponse.json(retour, { status: 201 });
}
