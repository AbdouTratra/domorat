// Espace client — factures en attente de virement (paiement bancaire hors ligne)
// Chaque facture porte : IBAN/BIC, référence de virement, montant, statut.
// Aucune échéance : le client paie quand il le souhaite, la commande part dès réception des fonds.
import { redirect } from 'next/navigation';
import { Landmark, Warehouse } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { utilisateurCourant } from '@/lib/auth';
import { formatPrix, STATUTS_COMMANDE, coordonneesBancaires } from '@/lib/constants';
import BoutonImprimer from '@/components/ui/BoutonImprimer';

export const dynamic = 'force-dynamic';

export default async function MesFactures() {
  const user = await utilisateurCourant();
  if (!user) redirect('/connexion?suivant=/compte/factures');

  const banque = coordonneesBancaires();

  // Factures de virement en attente (commandes BANK_TRANSFER non payées)
  const commandes = await prisma.order.findMany({
    where: {
      userId: user.id,
      paymentMethod: 'BANK_TRANSFER',
      status: { in: ['EN_ATTENTE_PAIEMENT', 'EN_STOCKAGE'] },
    },
    include: { items: { include: { product: true } }, invoices: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Mes factures en attente</h1>
      <p className="text-slate-500 text-sm mb-6">
        Effectuez le virement quand vous le souhaitez : la commande sera préparée dès réception des fonds.
      </p>

      {commandes.length === 0 ? (
        <p className="text-slate-500">Aucune facture en attente de paiement.</p>
      ) : (
        <div className="space-y-4">
          {commandes.map((cmd) => {
            const facture = cmd.invoices[0];
            return (
              <div key={cmd.id} id="zoneImpression" className="bg-white rounded-2xl border p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-900">Facture {facture?.reference ?? cmd.reference}</p>
                    <p className="text-xs text-slate-500">
                      {STATUTS_COMMANDE[cmd.status]}
                      {cmd.storageRequested && ' · Produits en stockage'}
                      {cmd.remisePct > 0 && ` · Réduction volume −${cmd.remisePct} %`}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-xl font-bold text-brand-600">{formatPrix(cmd.total)}</p>
                    <BoutonImprimer label="Imprimer la facture" />
                  </div>
                </div>

                {/* Coordonnées bancaires pour le virement */}
                <div className="mt-4 bg-slate-50 border rounded-xl p-4 text-xs space-y-2">
                  <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                    <Landmark className="w-4 h-4 text-brand-600" /> Coordonnées bancaires pour le virement
                  </p>
                  <dl className="grid grid-cols-1 md:grid-cols-2 gap-1">
                    <div><dt className="text-slate-500">Titulaire</dt><dd className="font-mono text-slate-800">{banque.titulaire}</dd></div>
                    <div><dt className="text-slate-500">Banque</dt><dd className="font-mono text-slate-800">{banque.banque}</dd></div>
                    <div><dt className="text-slate-500">IBAN</dt><dd className="font-mono text-slate-800 break-all">{facture?.iban ?? banque.iban}</dd></div>
                    <div><dt className="text-slate-500">BIC</dt><dd className="font-mono text-slate-800">{facture?.bic ?? banque.bic}</dd></div>
                  </dl>
                  <p className="text-slate-700">
                    Référence à indiquer lors du virement :{' '}
                    <span className="font-mono font-semibold">{facture?.reference ?? cmd.reference}</span>
                  </p>
                  <p className="text-slate-500">
                    Statut : <strong>{facture?.status === 'PAID' ? 'Virement reçu' : 'En attente du virement'}</strong>
                  </p>
                </div>

                {cmd.storageRequested && (
                  <p className="mt-3 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2.5 flex items-center gap-1.5">
                    <Warehouse className="w-4 h-4" /> Produits réservés en entrepôt
                    {cmd.storageMonths ? ` (${cmd.storageMonths} mois)` : ''} — livraison sur demande.
                  </p>
                )}

                <ul className="text-sm mt-3 space-y-1 border-t pt-3">
                  {cmd.items.map((i) => (
                    <li key={i.id} className="flex justify-between text-slate-600">
                      <span>{i.quantity} × {i.product.nom}</span>
                      <span>{formatPrix(i.prixUnitaire)}</span>
                    </li>
                  ))}
                  {cmd.remisePct > 0 && (
                    <li className="flex justify-between text-green-600 font-semibold">
                      <span>Réduction volume −{cmd.remisePct} %</span>
                      <span>−{formatPrix(cmd.remiseMontant)}</span>
                    </li>
                  )}
                  {parseFloat(String(cmd.fraisStockage)) > 0 && (
                    <li className="flex justify-between text-slate-600">
                      <span>Stockage en entrepôt{cmd.storageMonths ? ` (${cmd.storageMonths} mois)` : ''}</span>
                      <span>{formatPrix(cmd.fraisStockage)}</span>
                    </li>
                  )}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
