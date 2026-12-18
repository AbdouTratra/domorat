// GET /api/recherche/suggestions?q=... — auto-complétion de la barre de recherche
// Utilise Meilisearch si configuré, sinon repli sur la recherche SQL Prisma.
import { NextResponse } from 'next/server';
import { suggestions } from '@/lib/meilisearch';

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get('q') ?? '';
  const resultats = await suggestions(q, 6);
  return NextResponse.json({ resultats });
}
