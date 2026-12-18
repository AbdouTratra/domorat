// GET /api/produits — catalogue avec recherche et filtres
// Paramètres : ?q=recherche&categorie=ELECTRONIQUE&marque=Bosch&prixMin=0&prixMax=500
import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const where: Prisma.ProductWhereInput = {};

  const q = sp.get('q');
  if (q) {
    where.OR = [
      { nom: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
      { marque: { contains: q, mode: 'insensitive' } },
    ];
  }
  const categorie = sp.get('categorie');
  if (categorie) where.categorie = categorie as Prisma.EnumCategorieFilter['equals'];
  const marque = sp.get('marque');
  if (marque) where.marque = marque;
  const prixMin = sp.get('prixMin');
  const prixMax = sp.get('prixMax');
  if (prixMin || prixMax) {
    where.prix = {
      ...(prixMin ? { gte: parseFloat(prixMin) } : {}),
      ...(prixMax ? { lte: parseFloat(prixMax) } : {}),
    };
  }

  const produits = await prisma.product.findMany({ where, orderBy: { createdAt: 'desc' } });
  return NextResponse.json(produits);
}
