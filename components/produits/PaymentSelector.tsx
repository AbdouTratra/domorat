'use client';

// Sélecteur de mode de paiement sur la fiche produit (achat direct, 1 article) :
//   Option 1 — Stripe        : paiement immédiat par carte (Visa, Mastercard, Apple Pay, Google Pay)
//   Option 2 — PayPal        : paiement immédiat via compte PayPal
//   Option 3 — Virement      : facture envoyée par e-mail, virement bancaire libre
//                              (pas de délai imposé — expédition dès réception des fonds)
//   Option (tous modes)      : stockage en entrepôt, frais au m³/mois.
// La commande est créée via POST /api/commandes.
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CreditCard, Wallet, FileText, Warehouse, Lock, Info } from 'lucide-react';
import { formatPrix, fraisStockage, DUREES_STOCKAGE, PRIX_STOCKAGE_EUR_M3_MOIS, VOLUME_MOYEN_M3_PAR_ARTICLE } from '@/lib/constants';

interface Props {
  produit: { id: string; nom: string; prix: number; stock: number };
  connecte: boolean;
}

type ModePaiement = 'STRIPE' | 'PAYPAL' | 'BANK_TRANSFER';

export default function PaymentSelector({ produit, connecte }: Props) {
  const router = useRouter();
  const [mode, setMode] = useState<ModePaiement>('STRIPE');
  const [stockage, setStockage] = useState(false);
  const [moisStockage, setMoisStockage] = useState<number>(1);
  const [chargement, setChargement] = useState(false);
  const [message, setMessage] = useState<{ type: 'erreur' | 'succes'; texte: string } | null>(null);

  const frais = stockage ? fraisStockage(1, moisStockage) : 0;
  const totalFinal = produit.prix + frais;

  async function commander() {
    setChargement(true);
    setMessage(null);
    try {
      const res = await fetch('/api/commandes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{ productId: produit.id, quantity: 1 }],
          paymentMethod: mode,
          storageRequested: stockage,
          storageMonths: stockage ? moisStockage : undefined,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage({ type: 'erreur', texte: data.erreur ?? 'Erreur lors de la commande.' });
      } else if (data.urlPaiement) {
        // Stripe ou PayPal : redirection vers la page de paiement sécurisée
        window.location.href = data.urlPaiement;
      } else {
        // Virement après facture : commande enregistrée
        setMessage({ type: 'succes', texte: data.message ?? 'Commande enregistrée.' });
        setTimeout(() => router.push('/compte/factures'), 2500);
      }
    } catch {
      setMessage({ type: 'erreur', texte: 'Erreur réseau. Réessayez.' });
    } finally {
      setChargement(false);
    }
  }

  const carte =
    'flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition text-left';

  return (
    <div className="border border-slate-200 rounded-2xl p-5 space-y-4">
      <h3 className="font-bold text-slate-900 flex items-center gap-2">
        <Lock className="w-4 h-4 text-brand-600" /> Mode de paiement
      </h3>

      {/* Option 1 : Stripe */}
      <label className={`${carte} ${mode === 'STRIPE' ? 'border-brand-600 bg-brand-50' : 'border-slate-200'}`}>
        <input type="radio" name="paiement" checked={mode === 'STRIPE'} onChange={() => setMode('STRIPE')} className="mt-1 accent-brand-600" />
        <div>
          <p className="font-semibold text-sm text-slate-900 flex items-center gap-1.5">
            <CreditCard className="w-4 h-4 text-brand-600" /> Payer maintenant — Stripe
          </p>
          <p className="text-xs text-slate-500">Carte bancaire (Visa, Mastercard), Apple Pay, Google Pay. 3D Secure.</p>
        </div>
      </label>

      {/* Option 2 : PayPal */}
      <label className={`${carte} ${mode === 'PAYPAL' ? 'border-brand-600 bg-brand-50' : 'border-slate-200'}`}>
        <input type="radio" name="paiement" checked={mode === 'PAYPAL'} onChange={() => setMode('PAYPAL')} className="mt-1 accent-brand-600" />
        <div>
          <p className="font-semibold text-sm text-slate-900 flex items-center gap-1.5">
            <Wallet className="w-4 h-4 text-brand-600" /> Payer maintenant — PayPal
          </p>
          <p className="text-xs text-slate-500">Compte PayPal ou carte via PayPal. Protection des achats incluse.</p>
        </div>
      </label>

      {/* Option 3 : Virement après facture */}
      <label className={`${carte} ${mode === 'BANK_TRANSFER' ? 'border-brand-600 bg-brand-50' : 'border-slate-200'}`}>
        <input type="radio" name="paiement" checked={mode === 'BANK_TRANSFER'} onChange={() => setMode('BANK_TRANSFER')} className="mt-1 accent-brand-600" />
        <div>
          <p className="font-semibold text-sm text-slate-900 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-brand-600" /> Virement bancaire après facture
          </p>
          <p className="text-xs text-slate-500">
            Facture envoyée par e-mail avec la référence de commande ; coordonnées bancaires (IBAN/BIC)
            communiquées sur demande. Vous payez quand vous le souhaitez — expédition dès réception des fonds.
          </p>
        </div>
      </label>

      {/* Option de stockage en entrepôt (tous modes) */}
      <label className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 cursor-pointer">
        <input type="checkbox" checked={stockage} onChange={(e) => setStockage(e.target.checked)} className="mt-1 accent-accent-500" />
        <div className="text-xs text-slate-700 space-y-2">
          <p className="font-semibold text-sm text-slate-900 flex items-center gap-1.5">
            <Warehouse className="w-4 h-4 text-accent-600" /> Stockage en entrepôt
          </p>
          <p>
            Produits réservés et conservés avant livraison. Frais :{' '}
            <strong>{PRIX_STOCKAGE_EUR_M3_MOIS} €/mois par m³</strong> (≈ {VOLUME_MOYEN_M3_PAR_ARTICLE} m³ par article).
          </p>
          {stockage && (
            <div className="flex items-center gap-2">
              <label htmlFor="duree-stockage-fiche" className="shrink-0">Durée :</label>
              <select
                id="duree-stockage-fiche"
                value={moisStockage}
                onChange={(e) => setMoisStockage(parseInt(e.target.value, 10))}
                className="border rounded-lg px-2 py-1.5 text-xs bg-white"
              >
                {DUREES_STOCKAGE.map((m) => (
                  <option key={m} value={m}>{m} mois</option>
                ))}
              </select>
              <span className="font-semibold text-accent-700">Frais estimés : {formatPrix(frais)}</span>
            </div>
          )}
        </div>
      </label>

      {!connecte && (
        <p className="text-xs text-slate-500 flex items-start gap-1.5 bg-slate-50 p-3 rounded-lg">
          <Info className="w-4 h-4 shrink-0" />
          Vous devez être connecté pour commander — le panier et la sélection seront conservés.
        </p>
      )}

      {message && (
        <p className={`text-sm font-medium p-3 rounded-lg ${
          message.type === 'erreur' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'
        }`}>
          {message.texte}
        </p>
      )}

      <button
        onClick={commander}
        disabled={chargement || produit.stock === 0}
        className="w-full bg-accent-500 hover:bg-accent-600 text-white font-bold py-3.5 rounded-xl transition shadow-md disabled:opacity-50"
      >
        {chargement
          ? 'Traitement…'
          : mode === 'BANK_TRANSFER'
          ? 'Recevoir ma facture et commander'
          : `Payer ${formatPrix(totalFinal)} maintenant`}
      </button>
    </div>
  );
}
