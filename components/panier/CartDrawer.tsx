'use client';

// Panier latéral (slide-over) avec récapitulatif et réductions volume en temps réel.
// Les remises dépendent du nombre d'articles DIFFÉRENTS du panier :
//   3 → −5 %, 5 → −10 %, 10 → −15 %, 20 → −20 %.
import Link from 'next/link';
import { X, Trash2, Minus, Plus, PartyPopper } from 'lucide-react';
import { usePanier } from '@/lib/panier';
import { formatPrix, palierSuivant, SEUIL_GRAND_PANIER_EUR } from '@/lib/constants';

export default function CartDrawer() {
  const {
    items, ouvert, setOuvert, retirer, changerQuantite,
    nbArticles, sousTotal, remisePct, montantRemise, totalApresRemise,
    remiseGrandPanierPct, montantRemiseGrandPanier, totalFinal,
  } = usePanier();

  const pct = remisePct();
  const pctGrandPanier = remiseGrandPanierPct();
  const prochain = palierSuivant(items.length);
  // Progression vers le seuil grand panier (−20 % dès 999 €, livraison incluse)
  const manquantsGrandPanier = Math.max(0, SEUIL_GRAND_PANIER_EUR - totalApresRemise());

  return (
    <>
      {/* Overlay */}
      {ouvert && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-50"
          onClick={() => setOuvert(false)}
        />
      )}
      {/* Panneau */}
      <aside
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 shadow-2xl transition-transform duration-300 flex flex-col ${
          ouvert ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="font-bold text-lg text-slate-900">Votre panier</h2>
          <button onClick={() => setOuvert(false)} className="p-2 hover:bg-slate-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <p className="p-8 text-center text-slate-500">Votre panier est vide.</p>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto divide-y">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3 p-4">
                  {item.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.image} alt={item.nom} className="w-16 h-16 rounded-lg object-cover" />
                  )}
                  <div className="flex-1">
                    <p className="font-medium text-sm text-slate-900">{item.nom}</p>
                    <p className="text-brand-600 font-semibold text-sm">{formatPrix(item.prix)}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => changerQuantite(item.id, item.quantity - 1)}
                        aria-label="Diminuer la quantité"
                        className="p-1 border rounded-md hover:bg-slate-100"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-sm w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => changerQuantite(item.id, item.quantity + 1)}
                        aria-label="Augmenter la quantité"
                        className="p-1 border rounded-md hover:bg-slate-100"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => retirer(item.id)}
                        aria-label="Retirer l'article"
                        className="ml-auto text-red-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Récapitulatif avec réduction volume */}
            <div className="border-t p-4 space-y-3">
              <div className="flex justify-between text-sm text-slate-500">
                <span>
                  Sous-total ({nbArticles()} article{nbArticles() > 1 ? 's' : ''} —{' '}
                  {items.length} différent{items.length > 1 ? 's' : ''})
                </span>
                <span>{formatPrix(sousTotal())}</span>
              </div>

              {pct > 0 && (
                <div className="flex justify-between text-sm text-green-600 font-semibold">
                  <span>Réduction volume −{pct} %</span>
                  <span>−{formatPrix(montantRemise())}</span>
                </div>
              )}

              {/* Réduction grand panier : −20 % dès 999 € (livraison incluse) */}
              {pctGrandPanier > 0 && (
                <div className="flex justify-between text-sm text-green-600 font-semibold">
                  <span>Grand panier −{pctGrandPanier} % (dès 999 €)</span>
                  <span>−{formatPrix(montantRemiseGrandPanier())}</span>
                </div>
              )}

              {/* Message de progression vers le prochain palier */}
              {prochain ? (
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  Plus que <strong>{prochain.manquants} article{prochain.manquants > 1 ? 's' : ''}</strong>{' '}
                  différent{prochain.manquants > 1 ? 's' : ''} pour obtenir <strong>−{prochain.pct} %</strong> !
                </p>
              ) : (
                <p className="text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2 flex items-center gap-1.5">
                  <PartyPopper className="w-3.5 h-3.5" /> Réduction maximale de −20 % appliquée !
                </p>
              )}

              {/* Progression vers la réduction grand panier */}
              {pctGrandPanier === 0 && manquantsGrandPanier > 0 && (
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  Plus que <strong>{formatPrix(manquantsGrandPanier)}</strong> pour bénéficier de <strong>−20 %</strong> (dès 999 €, livraison incluse) !
                </p>
              )}

              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-brand-600">{formatPrix(totalFinal())}</span>
              </div>

              <Link
                href="/commande"
                onClick={() => setOuvert(false)}
                className="block w-full text-center bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 rounded-xl transition"
              >
                Passer commande
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
