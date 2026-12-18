// POST /api/avis — publication d'un avis (note + commentaire) sur un produit
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { utilisateurCourant } from '@/lib/auth';

export async function POST(req: Request) {
  const user = await utilisateurCourant();
  if (!user) return NextResponse.json({ erreur: 'Connectez-vous pour donner un avis.' }, { status: 401 });

  const { productId, rating, comment } = await req.json();
  if (!productId || !rating || rating < 1 || rating > 5) {
    return NextResponse.json({ erreur: 'Produit et note (1 à 5) requis.' }, { status: 400 });
  }

  const avis = await prisma.review.upsert({
    where: { productId_userId: { productId, userId: user.id } },
    update: { rating, comment: comment ?? '' },
    create: { productId, userId: user.id, rating, comment: comment ?? '' },
    include: { user: { select: { nom: true } } },
  });
  return NextResponse.json(avis, { status: 201 });
}
