// Espace client — factures en attente (paiement après facture)
import { redirect } from 'next/navigation';
import { CalendarClock, Warehouse } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { utilisateurCourant } from '@/lib/auth';
import { formatPrix, STATUTS_COMMANDE } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export default async function MesFactures() {
  const user = await utilisateurCourant();
  if (!user) redirect('/connexion?suivant=/compte/factures');

  // Commandes réglées après facture, en attente de paiement
  const factures = await prisma.order.findMany({
    where: { userId: user.id, paymentMethod: 'INVOICE', status: { in: ['FACTURE_EMISE', 'EN_STOCKAGE'] } },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Mes factures en attente</h1>

      {factures.length === 0 ? (
        <p className="text-slate-500">Aucune facture en attente de paiement.</p>
      ) : (
        <div className="space-y-4">
          {factures.map((f) => {
            const joursRestants = f.invoiceDueDate
              ? Math.ceil((f.invoiceDueDate.getTime() - Date.now()) / 86400000)
              : null;
            return (
              <div key={f.id} className="bg-white rounded-2xl border p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-900">Facture {f.reference}</p>
                    <p className="text-xs text-slate-500">
                      {STATUTS_COMMANDE[f.status]}
                      {f.storageRequested && ' · Produits en stockage'}
                    </p>
                  </div>
                  <p className="text-xl font-bold text-brand-600">{formatPrix(f.total)}</p>
                </div>
                <div className="mt-3 flex flex-wrap gap-3 text-sm">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                    (joursRestants ?? 0) <= 7 ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-600'
                  }`}>
                    <CalendarClock className="w-3.5 h-3.5" />
                    Échéance : {f.invoiceDueDate?.toLocaleDateString('fr-FR')} ({joursRestants} j restants)
                  </span>
                  {f.storageRequested && (
                    <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 px-3 py-1.5 rounded-full text-xs font-semibold">
                      <Warehouse className="w-3.5 h-3.5" /> Livraison sur demande
                    </span>
                  )}
                </div>
                <ul className="text-sm mt-3 space-y-1 border-t pt-3">
                  {f.items.map((i) => (
                    <li key={i.id} className="flex justify-between text-slate-600">
                      <span>{i.quantity} × {i.product.nom}</span>
                      <span>{formatPrix(i.prixUnitaire)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
