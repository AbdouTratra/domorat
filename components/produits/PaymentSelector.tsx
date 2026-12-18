'use client';

// Sélecteur de mode de paiement sur la fiche produit :
//   Option 1 — Stripe  : paiement immédiat (carte bancaire, Apple Pay)
//   Option 2 — Facture : paiement à 30 jours, réservé aux clients vérifiés/Pro,
//                        avec option "Stockage en entrepôt"
// La commande est créée via POST /api/commandes.
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CreditCard, FileText, Warehouse, Lock, Info } from 'lucide-react';
import { formatPrix } from '@/lib/constants';

interface Props {
  produit: { id: string; nom: string; prix: number; stock: number };
  connecte: boolean;
  eligibleFacture: boolean; // isTrustedForInvoice du compte connecté
}

export default function PaymentSelector({ produit, connecte, eligibleFacture }: Props) {
  const router = useRouter();
  const [mode, setMode] = useState<'STRIPE' | 'INVOICE'>('STRIPE');
  const [stockage, setStockage] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [message, setMessage] = useState<{ type: 'erreur' | 'succes'; texte: string } | null>(null);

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
          // Stockage en entrepôt uniquement pour le paiement après facture
          storageRequested: mode === 'INVOICE' ? stockage : false,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage({ type: 'erreur', texte: data.erreur ?? 'Erreur lors de la commande.' });
      } else if (data.urlPaiement) {
        // Stripe : redirection vers la page de paiement sécurisée
        window.location.href = data.urlPaiement;
      } else {
        // Facture : commande enregistrée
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
          <p className="text-xs text-slate-500">Carte bancaire, Apple Pay. Paiement 100 % sécurisé (3D Secure).</p>
        </div>
      </label>

      {/* Option 2 : Paiement après facture */}
      <label className={`${carte} ${mode === 'INVOICE' ? 'border-brand-600 bg-brand-50' : 'border-slate-200'} ${
        !eligibleFacture ? 'opacity-60' : ''
      }`}>
        <input
          type="radio"
          name="paiement"
          checked={mode === 'INVOICE'}
          onChange={() => setMode('INVOICE')}
          disabled={!eligibleFacture}
          className="mt-1 accent-brand-600"
        />
        <div>
          <p className="font-semibold text-sm text-slate-900 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-brand-600" /> Paiement après facture — 30 jours
          </p>
          <p className="text-xs text-slate-500">
            {eligibleFacture
              ? 'Réservé à votre compte vérifié : facture émise, payable sous 30 jours.'
              : 'Réservé aux clients ayant validé leur identité ou comptes Pro/Fidèles. Vérifiez votre identité dans votre espace client.'}
          </p>
        </div>
      </label>

      {/* Option de stockage en entrepôt (uniquement en paiement après facture) */}
      {mode === 'INVOICE' && eligibleFacture && (
        <label className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 cursor-pointer">
          <input type="checkbox" checked={stockage} onChange={(e) => setStockage(e.target.checked)} className="mt-1 accent-accent-500" />
          <div>
            <p className="font-semibold text-sm text-slate-900 flex items-center gap-1.5">
              <Warehouse className="w-4 h-4 text-accent-600" /> Stockage en entrepôt
            </p>
            <p className="text-xs text-slate-600">
              Vos produits sont réservés et conservés en entrepôt. La facture est émise immédiatement
              avec une échéance à 30 jours ; vous demandez la livraison quand vous le souhaitez.
            </p>
          </div>
        </label>
      )}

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
          : mode === 'STRIPE'
          ? `Payer ${formatPrix(produit.prix)} maintenant`
          : 'Commander avec paiement après facture'}
      </button>
    </div>
  );
}
