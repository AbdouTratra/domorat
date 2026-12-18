// POST /api/auth/inscription — création de compte client
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { creerSession } from '@/lib/auth';

export async function POST(req: Request) {
  const { nom, email, password } = await req.json();
  if (!nom || !email || !password || password.length < 8) {
    return NextResponse.json(
      { erreur: 'Nom, email et mot de passe (8 caractères min.) requis.' },
      { status: 400 }
    );
  }
  const existant = await prisma.user.findUnique({ where: { email } });
  if (existant) {
    return NextResponse.json({ erreur: 'Un compte existe déjà avec cet email.' }, { status: 409 });
  }
  const user = await prisma.user.create({
    data: { nom, email, password: await bcrypt.hash(password, 10) },
  });
  await creerSession(user.id);
  return NextResponse.json({ ok: true });
}
