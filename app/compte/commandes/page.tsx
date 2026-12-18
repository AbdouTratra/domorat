// Espace client — historique des commandes avec suivi des colis
import { redirect } from 'next/navigation';
import { MapPin, Warehouse } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { utilisateurCourant } from '@/lib/auth';
import { formatPrix, STATUTS_COMMANDE } from '@/lib/constants';

export const dynamic = 'force-dynamic';

// Étapes de suivi affichées selon le statut de la commande
const ETAPES = ['EN_ATTENTE_PAIEMENT', 'PAYEE', 'EN_PREPARATION', 'EXPEDIEE', 'LIVREE'] as const;

export default async function MesCommandes() {
  const user = await utilisateurCourant();
  if (!user) redirect('/connexion?suivant=/compte/commandes');

  const commandes = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Mes commandes</h1>

      {commandes.length === 0 && <p className="text-slate-500">Aucune commande.</p>}

      <div className="space-y-6">
        {commandes.map((cmd) => {
          // Étape actuelle dans le suivi (mode facture : on part de la facture émise)
          const idx =
            cmd.paymentMethod === 'INVOICE'
              ? ['FACTURE_EMISE', 'EN_STOCKAGE'].includes(cmd.status) ? 1
              : ETAPES.indexOf(cmd.status as never) === -1 ? 4 : ETAPES.indexOf(cmd.status as never)
              : Math.max(ETAPES.indexOf(cmd.status as never), 0);

          return (
            <div key={cmd.id} className="bg-white rounded-2xl border p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <p className="font-bold text-slate-900">{cmd.reference}</p>
                  <p className="text-xs text-slate-500">{new Date(cmd.createdAt).toLocaleDateString('fr-FR')}</p>
                </div>
                <span className="text-xs font-semibold bg-brand-50 text-brand-700 px-3 py-1.5 rounded-full">
                  {STATUTS_COMMANDE[cmd.status]}
                </span>
                <p className="font-bold text-brand-600">{formatPrix(cmd.total)}</p>
              </div>

              {/* Barre de suivi du colis */}
              <div className="flex items-center gap-1 mb-4">
                {ETAPES.map((etape, i) => (
                  <div key={etape} className="flex-1">
                    <div className={`h-1.5 rounded-full ${i <= idx ? 'bg-brand-600' : 'bg-slate-200'}`} />
                    <p className="text-[10px] text-slate-400 mt-1 capitalize">
                      {STATUTS_COMMANDE[etape].split(' ')[0]}
                    </p>
                  </div>
                ))}
              </div>

              {cmd.storageRequested && (
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2.5 mb-3 flex items-center gap-1.5">
                  <Warehouse className="w-4 h-4" /> Produits réservés en entrepôt —
                  facture payable avant le {cmd.invoiceDueDate?.toLocaleDateString('fr-FR')}.
                </p>
              )}

              <ul className="text-sm space-y-1">
                {cmd.items.map((item) => (
                  <li key={item.id} className="flex justify-between">
                    <span>{item.quantity} × {item.product.nom}</span>
                    <span className="text-slate-500">{formatPrix(item.prixUnitaire)}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-slate-400 mt-3 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {cmd.adresseLivraison}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
