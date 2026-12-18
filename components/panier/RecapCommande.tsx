'use client';

// Récapitulatif de commande : réduction volume + 3 modes de paiement
// (Stripe / PayPal / virement après facture) + option stockage en entrepôt.
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CreditCard, Wallet, FileText, Warehouse, Trash2 } from 'lucide-react';
import { usePanier } from '@/lib/panier';
import {
  formatPrix, palierSuivant, palierPrixSuivant, fraisStockage, DUREES_STOCKAGE,
  PRIX_STOCKAGE_EUR_M3_MOIS, VOLUME_MOYEN_M3_PAR_ARTICLE,
} from '@/lib/constants';

type ModePaiement = 'STRIPE' | 'PAYPAL' | 'BANK_TRANSFER';

interface Props {
  catalogue: { id: string; nom: string; prix: number; stock: number }[];
  connecte: boolean;
  adresse: string | null;
}

export default function RecapCommande({ catalogue, connecte, adresse }: Props) {
  const router = useRouter();
  const { items, retirer, vider, nbArticles, sousTotal, remisePct, montantRemise, totalApresRemise, remisePalierPrixPct, montantRemisePalierPrix, totalFinal } = usePanier();
  const [mode, setMode] = useState<ModePaiement>('STRIPE');
  const [stockage, setStockage] = useState(false);
  const [moisStockage, setMoisStockage] = useState<number>(1);
  const [chargement, setChargement] = useState(false);
  const [message, setMessage] = useState<{ type: 'erreur' | 'succes'; texte: string } | null>(null);

  const remise = remisePct();
  const pctPalierPrix = remisePalierPrixPct();
  const frais = stockage ? fraisStockage(nbArticles(), moisStockage) : 0;
  const totalFinalCommande = totalFinal() + frais;
  const prochain = palierSuivant(items.length);
  const prochainPrix = palierPrixSuivant(totalApresRemise());

  async function commander() {
    setChargement(true);
    setMessage(null);
    try {
      const res = await fetch('/api/commandes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
          paymentMethod: mode,
          storageRequested: stockage,
          storageMonths: stockage ? moisStockage : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: 'erreur', texte: data.erreur ?? 'Erreur.' });
      } else if (data.urlPaiement) {
        window.location.href = data.urlPaiement; // Stripe Checkout ou approbation PayPal
      } else {
        // Virement après facture : commande enregistrée, facture envoyée
        vider();
        setMessage({ type: 'succes', texte: data.message ?? 'Commande enregistrée.' });
        setTimeout(() => router.push('/compte/factures'), 2500);
      }
    } catch {
      setMessage({ type: 'erreur', texte: 'Erreur réseau.' });
    } finally {
      setChargement(false);
    }
  }

  if (items.length === 0) {
    return <p className="text-slate-500">Votre panier est vide.</p>;
  }

  const enStock = (id: string) => catalogue.find((c) => c.id === id)?.stock ?? 0;
  const carte = 'flex gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition';

  return (
    <div className="grid lg:grid-cols-[1fr_380px] gap-8">
      {/* Articles + adresse */}
      <div className="bg-white rounded-2xl border divide-y">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-4 p-4">
            <div className="flex-1">
              <p className="font-medium text-sm">{item.nom}</p>
              <p className="text-xs text-slate-500">
                {item.quantity} × {formatPrix(item.prix)}
              </p>
            </div>
            <p className="font-bold text-sm">{formatPrix(item.prix * item.quantity)}</p>
            <button onClick={() => retirer(item.id)} aria-label="Retirer l'article" className="text-red-400 hover:text-red-600">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
        {adresse && (
          <div className="p-4 text-sm">
            <span className="font-semibold text-slate-900">Livraison : </span>
            <span className="text-slate-600">{adresse}</span>
          </div>
        )}
      </div>

      {/* Paiement */}
      <div className="bg-white rounded-2xl border p-5 space-y-4 h-fit">
        <h2 className="font-bold text-slate-900">Paiement</h2>

        {/* Option 1 — Stripe */}
        <label className={`${carte} ${mode === 'STRIPE' ? 'border-brand-600 bg-brand-50' : 'border-slate-200'}`}>
          <input type="radio" name="pm" checked={mode === 'STRIPE'} onChange={() => setMode('STRIPE')} className="mt-1 accent-brand-600" />
          <div>
            <p className="font-semibold text-sm flex items-center gap-1.5"><CreditCard className="w-4 h-4 text-brand-600" /> Payer maintenant — Stripe</p>
            <p className="text-xs text-slate-500">Carte bancaire (Visa, Mastercard), Apple Pay, Google Pay. 3D Secure.</p>
          </div>
        </label>

        {/* Option 2 — PayPal */}
        <label className={`${carte} ${mode === 'PAYPAL' ? 'border-brand-600 bg-brand-50' : 'border-slate-200'}`}>
          <input type="radio" name="pm" checked={mode === 'PAYPAL'} onChange={() => setMode('PAYPAL')} className="mt-1 accent-brand-600" />
          <div>
            <p className="font-semibold text-sm flex items-center gap-1.5"><Wallet className="w-4 h-4 text-brand-600" /> Payer maintenant — PayPal</p>
            <p className="text-xs text-slate-500">Compte PayPal ou carte via PayPal. Protection des achats incluse.</p>
          </div>
        </label>

        {/* Option 3 — Virement après facture */}
        <label className={`${carte} ${mode === 'BANK_TRANSFER' ? 'border-brand-600 bg-brand-50' : 'border-slate-200'}`}>
          <input type="radio" name="pm" checked={mode === 'BANK_TRANSFER'} onChange={() => setMode('BANK_TRANSFER')} className="mt-1 accent-brand-600" />
          <div>
            <p className="font-semibold text-sm flex items-center gap-1.5"><FileText className="w-4 h-4 text-brand-600" /> Virement bancaire après facture</p>
            <p className="text-xs text-slate-500">
              Facture envoyée par e-mail ; coordonnées bancaires communiquées sur demande. Vous effectuez le virement quand vous le souhaitez —
              la commande part dès réception des fonds.
            </p>
          </div>
        </label>

        {/* Option stockage en entrepôt (tous modes de paiement) */}
        <label className="flex gap-3 p-3.5 rounded-xl border border-amber-200 bg-amber-50 cursor-pointer">
          <input type="checkbox" checked={stockage} onChange={(e) => setStockage(e.target.checked)} className="mt-1 accent-accent-500" />
          <div className="text-xs text-slate-700 space-y-2">
            <p className="font-semibold text-sm text-slate-900 flex items-center gap-1.5">
              <Warehouse className="w-4 h-4 text-accent-600" /> Stockage en entrepôt
            </p>
            <p>
              Vos produits sont réservés et conservés en entrepôt avant livraison.
              Frais : <strong>{PRIX_STOCKAGE_EUR_M3_MOIS} €/mois par m³</strong> (≈ {VOLUME_MOYEN_M3_PAR_ARTICLE} m³ par article).
            </p>
            {stockage && (
              <div className="flex items-center gap-2">
                <label htmlFor="duree-stockage" className="shrink-0">Durée :</label>
                <select
                  id="duree-stockage"
                  value={moisStockage}
                  onChange={(e) => setMoisStockage(parseInt(e.target.value, 10))}
                  className="border rounded-lg px-2 py-1.5 text-xs bg-white"
                >
                  {DUREES_STOCKAGE.map((m) => (
                    <option key={m} value={m}>{m} mois</option>
                  ))}
                </select>
                <span className="font-semibold text-accent-700">
                  Frais estimés : {formatPrix(frais)}
                </span>
              </div>
            )}
          </div>
        </label>

        {/* Récapitulatif financier */}
        <div className="border-t pt-3 space-y-1.5 text-sm">
          <div className="flex justify-between text-slate-500">
            <span>Sous-total ({nbArticles()} articles — {items.length} différents)</span>
            <span>{formatPrix(sousTotal())}</span>
          </div>
          {remise > 0 && (
            <div className="flex justify-between text-green-600 font-semibold">
              <span>Réduction volume −{remise} %</span>
              <span>−{formatPrix(montantRemise())}</span>
            </div>
          )}
          {pctPalierPrix > 0 && (
            <div className="flex justify-between text-green-600 font-semibold">
              <span>Réduction montant −{pctPalierPrix} % (dès {pctPalierPrix === 20 ? '999 €' : '200 €'})</span>
              <span>−{formatPrix(montantRemisePalierPrix())}</span>
            </div>
          )}
          {pctPalierPrix === 0 && prochainPrix && (
            <p className="text-xs text-amber-700">
              Plus que <strong>{formatPrix(prochainPrix.manquants)}</strong> pour bénéficier de −{prochainPrix.pct} % !
            </p>
          )}
          {prochain && (
            <p className="text-xs text-amber-700">
              Plus que <strong>{prochain.manquants}</strong> article{prochain.manquants > 1 ? 's' : ''} différent
              {prochain.manquants > 1 ? 's' : ''} pour obtenir −{prochain.pct} % !
            </p>
          )}
          {frais > 0 && (
            <div className="flex justify-between text-slate-700">
              <span>Stockage en entrepôt ({moisStockage} mois)</span>
              <span>{formatPrix(frais)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-lg pt-2 border-t">
            <span>Total</span>
            <span className="text-brand-600">{formatPrix(totalFinalCommande)}</span>
          </div>
        </div>

        {message && (
          <p className={`text-sm p-3 rounded-lg ${message.type === 'erreur' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'}`}>
            {message.texte}
          </p>
        )}

        <button
          onClick={commander}
          disabled={chargement || items.some((i) => enStock(i.id) < i.quantity)}
          className="w-full bg-accent-500 hover:bg-accent-600 text-white font-bold py-3.5 rounded-xl transition disabled:opacity-50"
        >
          {chargement
            ? 'Traitement…'
            : mode === 'BANK_TRANSFER'
            ? 'Recevoir ma facture et commander'
            : `Payer ${formatPrix(totalFinalCommande)}`}
        </button>
        {items.some((i) => enStock(i.id) < i.quantity) && (
          <p className="text-xs text-red-500">Stock insuffisant sur un article : ajustez les quantités.</p>
        )}
        {!connecte && <p className="text-xs text-slate-500">Connectez-vous pour finaliser la commande.</p>}
      </div>
    </div>
  );
}
