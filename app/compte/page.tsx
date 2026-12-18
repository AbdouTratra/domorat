// Espace client : tableau de bord (commandes, factures en attente, retours)
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Package, FileText, RotateCcw, Award } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { utilisateurCourant } from '@/lib/auth';
import { formatPrix, STATUTS_COMMANDE, STATUTS_RETOUR } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export default async function EspaceClient() {
  const user = await utilisateurCourant();
  if (!user) redirect('/connexion?suivant=/compte');

  const [commandes, retours] = await Promise.all([
    prisma.order.findMany({
      where: { userId: user.id },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.returnRequest.findMany({ where: { userId: user.id }, orderBy: { date: 'desc' }, take: 3 }),
  ]);

  const facturesEnAttente = commandes.filter(
    (c) => c.paymentMethod === 'BANK_TRANSFER' && ['EN_ATTENTE_PAIEMENT', 'EN_STOCKAGE'].includes(c.status)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Bonjour, {user.nom} 👋</h1>
          <p className="text-slate-500 text-sm">Votre espace client Domorat.</p>
        </div>
        {/* Badge de fidélité : −5 % sur une future commande, 1 badge gagné par commande */}
        <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
          <Award className="w-6 h-6 text-amber-600" />
          <div>
            <p className="font-semibold text-sm text-slate-900">
              {user.badgesFidelite} badge{user.badgesFidelite > 1 ? 's' : ''} de fidélité
            </p>
            <p className="text-xs text-slate-500">
              {user.badgesFidelite > 0
                ? '−5 % appliqués automatiquement sur votre prochaine commande.'
                : 'Passez une commande pour gagner un badge : −5 % sur un futur achat.'}
            </p>
          </div>
        </div>
      </div>

      {/* Raccourcis */}
      <div className="grid md:grid-cols-3 gap-4 mb-10">
        {[
          { href: '/compte/commandes', icone: Package, titre: 'Mes commandes', desc: 'Historique et suivi des colis' },
          { href: '/compte/factures', icone: FileText, titre: 'Mes factures', desc: `${facturesEnAttente.length} facture(s) en attente` },
          { href: '/compte/retours', icone: RotateCcw, titre: 'Mes retours', desc: `${retours.length} retour(s) en cours` },
        ].map((c) => (
          <Link key={c.href} href={c.href} className="bg-white rounded-2xl border p-5 flex gap-4 items-center hover:shadow-md transition">
            <div className="w-11 h-11 bg-brand-50 text-brand-600 rounded-xl flex items-center justify-center">
              <c.icone className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-slate-900">{c.titre}</p>
              <p className="text-xs text-slate-500">{c.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Dernières commandes */}
      <h2 className="text-lg font-bold text-slate-900 mb-4">Dernières commandes</h2>
      {commandes.length === 0 ? (
        <p className="text-slate-500 text-sm">Aucune commande pour le moment.</p>
      ) : (
        <div className="space-y-3">
          {commandes.map((cmd) => (
            <div key={cmd.id} className="bg-white rounded-2xl border p-4 flex flex-wrap items-center gap-4">
              <div className="flex-1">
                <p className="font-semibold text-sm text-slate-900">Commande {cmd.reference}</p>
                <p className="text-xs text-slate-500">
                  {cmd.items.length} article(s) · {new Date(cmd.createdAt).toLocaleDateString('fr-FR')}
                  {cmd.storageRequested && ' · Stockage en entrepôt'}
                </p>
              </div>
              <span className="text-xs font-semibold bg-slate-100 px-3 py-1.5 rounded-full">
                {STATUTS_COMMANDE[cmd.status]}
              </span>
              <p className="font-bold text-brand-600">{formatPrix(cmd.total)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
