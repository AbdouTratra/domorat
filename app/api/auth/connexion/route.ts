// POST /api/auth/connexion — connexion par email + mot de passe
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { creerSession } from '@/lib/auth';

export async function POST(req: Request) {
  const { email, password } = await req.json();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password ?? '', user.password))) {
    return NextResponse.json({ erreur: 'Identifiants incorrects.' }, { status: 401 });
  }
  await creerSession(user.id);
  return NextResponse.json({ ok: true });
}
