import { NextResponse } from 'next/server';
import { DemandeType } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { envoyerEmail } from '@/lib/email';

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    const data: unknown = await req.json();
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return NextResponse.json({ erreur: 'Requête invalide.' }, { status: 400 });
    }
    body = data as Record<string, unknown>;
  } catch {
    return NextResponse.json({ erreur: 'Requête invalide.' }, { status: 400 });
  }

  const nom = typeof body.nom === 'string' ? body.nom.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (!nom || !email || !message) {
    return NextResponse.json({ erreur: 'Nom, e-mail et message sont requis.' }, { status: 400 });
  }
  if (nom.length > 120 || email.length > 254 || message.length > 5000) {
    return NextResponse.json({ erreur: 'Un ou plusieurs champs sont trop longs.' }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ erreur: 'Adresse e-mail invalide.' }, { status: 400 });
  }

  const demande = await prisma.demande.create({
    data: { type: DemandeType.CONTACT, nom, email, message },
    select: { id: true, createdAt: true },
  });

  const destinataire = process.env.GMAIL_NOTIFICATION_TO ?? process.env.GMAIL_USER;
  if (destinataire) {
    const echapper = (value: string) => value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
    await envoyerEmail(
      destinataire,
      `Nouvelle demande Domorat de ${nom}`,
      `<p><strong>Nom :</strong> ${echapper(nom)}</p><p><strong>E-mail :</strong> ${echapper(email)}</p><p><strong>Message :</strong></p><p>${echapper(message).replace(/\n/g, '<br>')}</p>`,
    );
  }

  return NextResponse.json(
    { ok: true, id: demande.id, message: 'Votre demande test a bien été enregistrée.' },
    { status: 201 },
  );
}
