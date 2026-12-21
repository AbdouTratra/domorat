import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { utilisateurCourant } from '@/lib/auth';
import { envoyerRelance } from '@/lib/email';

type CorpsRelance = {
  orderId?: unknown;
  subject?: unknown;
  message?: unknown;
  confirmation?: unknown;
};

export async function POST(req: Request) {
  const user = await utilisateurCourant();
  if (!user) {
    return NextResponse.json({ erreur: 'Non authentifié.' }, { status: 401 });
  }
  if (user.role !== 'ADMIN') {
    return NextResponse.json({ erreur: 'Accès administrateur requis.' }, { status: 403 });
  }

  let body: CorpsRelance;
  try {
    const parsed: unknown = await req.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return NextResponse.json({ erreur: 'Corps de requête invalide.' }, { status: 400 });
    }
    body = parsed as CorpsRelance;
  } catch {
    return NextResponse.json({ erreur: 'JSON invalide.' }, { status: 400 });
  }

  if (body.confirmation !== true) {
    return NextResponse.json({ erreur: 'Confirmation d’envoi requise.' }, { status: 400 });
  }

  const orderId = typeof body.orderId === 'string' ? body.orderId.trim() : '';
  const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!orderId || !subject || !message) {
    return NextResponse.json({ erreur: 'Commande, objet et message requis.' }, { status: 400 });
  }
  if (subject.length > 150 || message.length > 5000) {
    return NextResponse.json({ erreur: 'Objet ou message trop long.' }, { status: 400 });
  }

  const commande = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      reference: true,
      user: { select: { email: true } },
    },
  });
  if (!commande) {
    return NextResponse.json({ erreur: 'Commande introuvable.' }, { status: 404 });
  }

  try {
    await envoyerRelance({
      to: commande.user.email,
      reference: commande.reference,
      subject,
      message,
    });
  } catch {
    return NextResponse.json(
      { erreur: 'L’e-mail n’a pas pu être envoyé. Vérifiez la configuration Resend.' },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
