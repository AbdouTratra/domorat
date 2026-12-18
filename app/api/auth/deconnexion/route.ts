// POST /api/auth/deconnexion — fermeture de session
import { NextResponse } from 'next/server';
import { supprimerSession } from '@/lib/auth';

export async function POST() {
  await supprimerSession();
  return NextResponse.json({ ok: true });
}
