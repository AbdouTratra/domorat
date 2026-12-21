import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { utilisateurCourant } from '@/lib/auth';
import { formatPrix, LIBELLES_PAIEMENT, STATUTS_COMMANDE } from '@/lib/constants';
import FormulaireRelance, { type CommandeRelance } from '@/components/admin/FormulaireRelance';

export const dynamic = 'force-dynamic';

const inclusionCommandes = {
  user: { select: { nom: true, email: true } },
  items: { select: { id: true, quantity: true, product: { select: { nom: true } } } },
} satisfies Prisma.OrderInclude;

type CommandeAvecDetails = Prisma.OrderGetPayload<{ include: typeof inclusionCommandes }>;

function serialiserCommande(cmd: CommandeAvecDetails): CommandeRelance {
  return {
    id: cmd.id,
    reference: cmd.reference,
    nomClient: cmd.user.nom,
    emailClient: cmd.user.email,
    statut: STATUTS_COMMANDE[cmd.status],
    date: new Date(cmd.createdAt).toLocaleDateString('fr-FR'),
    total: formatPrix(cmd.total),
    articles: cmd.items.map((item) => ({ id: item.id, nom: item.product.nom, quantite: item.quantity })),
  };
}

export default async function PageRelances({ searchParams }: { searchParams: { q?: string; commande?: string } }) {
  const user = await utilisateurCourant();
  if (!user) redirect('/connexion?suivant=/admin/relances');
  if (user.role !== 'ADMIN') redirect('/compte');

  const q = typeof searchParams.q === 'string' ? searchParams.q.trim() : '';
  const where: Prisma.OrderWhereInput = q
    ? {
        OR: [
          { reference: { contains: q, mode: 'insensitive' } },
          { user: { is: { OR: [
            { nom: { contains: q, mode: 'insensitive' } },
            { email: { contains: q, mode: 'insensitive' } },
          ] } } },
        ],
      }
    : {};

  const [commandes, commandeSelectionnee] = await Promise.all([
    prisma.order.findMany({ where, include: inclusionCommandes, orderBy: { createdAt: 'desc' }, take: 100 }),
    searchParams.commande
      ? prisma.order.findUnique({ where: { id: searchParams.commande }, include: inclusionCommandes })
      : Promise.resolve(null),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-sm font-semibold text-brand-600">Administration</p>
          <h1 className="text-2xl font-bold text-slate-900">Relances clients</h1>
          <p className="text-sm text-slate-500">Consultez les commandes et préparez un e-mail de suivi depuis l’adresse professionnelle configurée.</p>
        </div>
        <Link href="/admin" className="text-sm font-semibold text-brand-600 hover:underline">Retour au back-office</Link>
      </div>

      <form method="get" className="flex gap-2 mb-6">
        <input name="q" defaultValue={q} placeholder="Référence, client ou e-mail" className="flex-1 rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-brand-500" />
        <button className="bg-slate-900 text-white font-semibold px-4 py-2 rounded-xl">Rechercher</button>
      </form>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">{commandes.length} commande(s)</h2>
          {commandes.length === 0 && <p className="text-slate-500">Aucune commande ne correspond à votre recherche.</p>}
          {commandes.map((cmd) => {
            const commande = serialiserCommande(cmd);
            return (
              <Link key={cmd.id} href={`/admin/relances?commande=${cmd.id}${q ? `&q=${encodeURIComponent(q)}` : ''}`} className="block bg-white rounded-2xl border p-4 hover:shadow-md transition">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-900">{cmd.reference}</p>
                    <p className="text-xs text-slate-500">{cmd.user.nom} · {cmd.user.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-brand-700">{commande.statut}</p>
                    <p className="text-sm font-bold text-brand-600">{commande.total}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-400 mt-2">{commande.date} · {LIBELLES_PAIEMENT[cmd.paymentMethod]}</p>
              </Link>
            );
          })}
        </section>
        <section>
          {commandeSelectionnee ? (
            <FormulaireRelance key={commandeSelectionnee.id} commande={serialiserCommande(commandeSelectionnee)} />
          ) : (
            <div className="bg-white rounded-2xl border p-5 text-slate-500">Sélectionnez une commande pour préparer une relance.</div>
          )}
        </section>
      </div>
    </div>
  );
}
