import { NextResponse } from 'next/server';
import { DemandeStatut, DemandeType, Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { utilisateurCourant } from '@/lib/auth';

const includeRelations = {
  order: {
    select: {
      id: true,
      reference: true,
      status: true,
      total: true,
      user: { select: { nom: true, email: true } },
    },
  },
  invoice: {
    select: { id: true, reference: true, status: true, amount: true },
  },
} satisfies Prisma.DemandeInclude;

async function estAdministrateur() {
  const user = await utilisateurCourant();
  return user?.role === 'ADMIN' ? user : null;
}

async function lireCorps(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const data: unknown = await req.json();
    return data && typeof data === 'object' && !Array.isArray(data)
      ? data as Record<string, unknown>
      : null;
  } catch {
    return null;
  }
}

function texte(valeur: unknown) {
  return typeof valeur === 'string' ? valeur.trim() : '';
}

function champsValides(nom: string, email: string, message: string) {
  if (!nom || !email || !message) return 'Nom, e-mail et message sont requis.';
  if (nom.length > 120 || email.length > 254 || message.length > 5000) return 'Un ou plusieurs champs sont trop longs.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Adresse e-mail invalide.';
  return null;
}

export async function GET() {
  if (!await estAdministrateur()) {
    return NextResponse.json({ erreur: 'Non autorisé.' }, { status: 401 });
  }

  const [demandes, commandes, factures] = await Promise.all([
    prisma.demande.findMany({ include: includeRelations, orderBy: { createdAt: 'desc' }, take: 200 }),
    prisma.order.findMany({
      select: {
        id: true,
        reference: true,
        status: true,
        user: { select: { nom: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
    }),
    prisma.invoice.findMany({
      select: {
        id: true,
        reference: true,
        status: true,
        amount: true,
        order: { select: { reference: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
    }),
  ]);

  return NextResponse.json({ demandes, commandes, factures });
}

export async function POST(req: Request) {
  if (!await estAdministrateur()) {
    return NextResponse.json({ erreur: 'Non autorisé.' }, { status: 401 });
  }
  const body = await lireCorps(req);
  if (!body) return NextResponse.json({ erreur: 'Requête invalide.' }, { status: 400 });

  const type = texte(body.type) as DemandeType;
  const statut = (texte(body.statut) || DemandeStatut.NOUVELLE) as DemandeStatut;
  const nom = texte(body.nom);
  const email = texte(body.email).toLowerCase();
  const message = texte(body.message);
  const orderId = texte(body.orderId) || null;
  const invoiceId = texte(body.invoiceId) || null;

  if (!Object.values(DemandeType).includes(type)) {
    return NextResponse.json({ erreur: 'Type de demande invalide.' }, { status: 400 });
  }
  if (!Object.values(DemandeStatut).includes(statut)) {
    return NextResponse.json({ erreur: 'Statut de demande invalide.' }, { status: 400 });
  }
  const erreurChamps = champsValides(nom, email, message);
  if (erreurChamps) return NextResponse.json({ erreur: erreurChamps }, { status: 400 });
  if (type === DemandeType.FACTURE && !orderId && !invoiceId) {
    return NextResponse.json({ erreur: 'Sélectionnez une commande ou une facture.' }, { status: 400 });
  }

  if (orderId && !await prisma.order.findUnique({ where: { id: orderId }, select: { id: true } })) {
    return NextResponse.json({ erreur: 'Commande introuvable.' }, { status: 400 });
  }
  if (invoiceId && !await prisma.invoice.findUnique({ where: { id: invoiceId }, select: { id: true } })) {
    return NextResponse.json({ erreur: 'Facture introuvable.' }, { status: 400 });
  }

  const demande = await prisma.demande.create({
    data: { type, statut, nom, email, message, orderId, invoiceId },
    include: includeRelations,
  });
  return NextResponse.json(demande, { status: 201 });
}

export async function PATCH(req: Request) {
  if (!await estAdministrateur()) {
    return NextResponse.json({ erreur: 'Non autorisé.' }, { status: 401 });
  }
  const body = await lireCorps(req);
  if (!body) return NextResponse.json({ erreur: 'Requête invalide.' }, { status: 400 });

  const id = texte(body.id);
  const statut = texte(body.statut) as DemandeStatut;
  if (!id || !Object.values(DemandeStatut).includes(statut)) {
    return NextResponse.json({ erreur: 'Demande ou statut invalide.' }, { status: 400 });
  }

  const existant = await prisma.demande.findUnique({ where: { id }, select: { id: true } });
  if (!existant) return NextResponse.json({ erreur: 'Demande introuvable.' }, { status: 404 });

  const demande = await prisma.demande.update({
    where: { id },
    data: { statut },
    include: includeRelations,
  });
  return NextResponse.json(demande);
}
