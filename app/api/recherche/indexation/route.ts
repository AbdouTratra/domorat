// POST /api/recherche/indexation — (ré)indexe tout le catalogue dans Meilisearch
// À appeler après un changement massif de catalogue, ou via un cron quotidien, avec :
//   x-api-secret: <ADMIN_API_SECRET>
import { NextResponse } from 'next/server';
import { indexerProduits } from '@/lib/meilisearch';

export async function POST(req: Request) {
  const secret = process.env.ADMIN_API_SECRET;
  if (!secret || req.headers.get('x-api-secret') !== secret) {
    return NextResponse.json({ erreur: 'Non autorisé.' }, { status: 401 });
  }

  try {
    const nb = await indexerProduits();
    return NextResponse.json({ indexes: nb });
  } catch (erreur) {
    return NextResponse.json({ erreur: String(erreur) }, { status: 500 });
  }
}
