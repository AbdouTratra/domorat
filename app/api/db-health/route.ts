import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const produits = await prisma.product.count();
    return NextResponse.json({ ok: true, produits });
  } catch (error) {
    const e = error as { message?: string; code?: string };
    return NextResponse.json(
      {
        ok: false,
        code: e.code ?? null,
        message: (e.message ?? 'erreur inconnue').slice(0, 600),
      },
      { status: 500 }
    );
  }
}
