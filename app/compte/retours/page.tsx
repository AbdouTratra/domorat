// Espace client — demandes de retour avec suivi du statut et création
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { utilisateurCourant } from '@/lib/auth';
import { STATUTS_RETOUR } from '@/lib/constants';
import FormulaireRetour from '@/components/ui/FormulaireRetour';

export const dynamic = 'force-dynamic';

// Couleurs de badge selon le statut du retour
const COULEURS: Record<string, string> = {
  DEMANDE: 'bg-yellow-100 text-yellow-700',
  EN_TRANSIT: 'bg-blue-100 text-blue-700',
  RECUE: 'bg-purple-100 text-purple-700',
  REMBOURSE: 'bg-green-100 text-green-700',
  REFUSEE: 'bg-red-100 text-red-700',
};

export default async function MesRetours() {
  const user = await utilisateurCourant();
  if (!user) redirect('/connexion?suivant=/compte/retours');

  const [retours, commandes] = await Promise.all([
    prisma.returnRequest.findMany({
      where: { userId: user.id },
      include: { order: { include: { items: { include: { product: true } } } } },
      orderBy: { date: 'desc' },
    }),
    // Commandes livrées ou payées : éligibles au retour
    prisma.order.findMany({
      where: { userId: user.id, status: { in: ['PAYEE', 'LIVREE', 'EXPEDIEE'] } },
      select: { id: true, reference: true },
    }),
  ]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Mes retours</h1>

      {/* Suivi des retours existants */}
      <div className="space-y-4 mb-10">
        {retours.length === 0 && <p className="text-slate-500">Aucune demande de retour.</p>}
        {retours.map((r) => (
          <div key={r.id} className="bg-white rounded-2xl border p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold text-slate-900">Retour — commande {r.order.reference}</p>
                <p className="text-xs text-slate-500">{r.date.toLocaleDateString('fr-FR')}</p>
              </div>
              <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${COULEURS[r.status]}`}>
                {STATUTS_RETOUR[r.status]}
              </span>
            </div>
            <p className="text-sm text-slate-600 mt-2">Motif : {r.reason}</p>
            <p className="text-xs text-slate-400 mt-2">
              Bon de retour : <span className="font-mono font-semibold">{r.returnLabel}</span> (à imprimer et coller sur le colis)
            </p>
          </div>
        ))}
      </div>

      {/* Nouvelle demande de retour */}
      {commandes.length > 0 && <FormulaireRetour commandes={commandes} />}
    </div>
  );
}
