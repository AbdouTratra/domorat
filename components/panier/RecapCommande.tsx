'use client';

// Récapitulatif de commande avec sélection du mode de paiement
// (même logique que PaymentSelector, appliquée à tout le panier)
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CreditCard, FileText, Warehouse, Trash2 } from 'lucide-react';
import { usePanier } from '@/lib/panier';
import { formatPrix } from '@/lib/constants';

interface Props {
  catalogue: { id: string; nom: string; prix: number; stock: number }[];
  connecte: boolean;
  eligibleFacture: boolean;
  adresse: string | null;
}

export default function RecapCommande({ catalogue, connecte, eligibleFacture, adresse }: Props) {
  const router = useRouter();
  const { items, retirer, total, vider } = usePanier();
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
          items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
          paymentMethod: mode,
          storageRequested: mode === 'INVOICE' ? stockage : false,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: 'erreur', texte: data.erreur ?? 'Erreur.' });
      } else if (data.urlPaiement) {
        window.location.href = data.urlPaiement; // Stripe Checkout
      } else {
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

  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-8">
      {/* Articles */}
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
            <button onClick={() => retirer(item.id)} className="text-red-400 hover:text-red-600">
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

        <label className={`flex gap-3 p-3.5 rounded-xl border-2 cursor-pointer ${mode === 'STRIPE' ? 'border-brand-600 bg-brand-50' : 'border-slate-200'}`}>
          <input type="radio" name="pm" checked={mode === 'STRIPE'} onChange={() => setMode('STRIPE')} className="mt-1 accent-brand-600" />
          <div>
            <p className="font-semibold text-sm flex items-center gap-1.5"><CreditCard className="w-4 h-4" /> Payer maintenant (Stripe)</p>
            <p className="text-xs text-slate-500">Carte bancaire, Apple Pay.</p>
          </div>
        </label>

        <label className={`flex gap-3 p-3.5 rounded-xl border-2 cursor-pointer ${mode === 'INVOICE' ? 'border-brand-600 bg-brand-50' : 'border-slate-200'} ${!eligibleFacture ? 'opacity-60' : ''}`}>
          <input
            type="radio" name="pm" checked={mode === 'INVOICE'} disabled={!eligibleFacture}
            onChange={() => setMode('INVOICE')} className="mt-1 accent-brand-600"
          />
          <div>
            <p className="font-semibold text-sm flex items-center gap-1.5"><FileText className="w-4 h-4" /> Paiement après facture</p>
            <p className="text-xs text-slate-500">{eligibleFacture ? 'Facture payable sous 30 jours.' : 'Réservé aux clients vérifiés / Pro.'}</p>
          </div>
        </label>

        {mode === 'INVOICE' && eligibleFacture && (
          <label className="flex gap-3 p-3.5 rounded-xl border border-amber-200 bg-amber-50 cursor-pointer">
            <input type="checkbox" checked={stockage} onChange={(e) => setStockage(e.target.checked)} className="mt-1 accent-accent-500" />
            <p className="text-xs text-slate-700">
              <span className="font-semibold flex items-center gap-1.5"><Warehouse className="w-3.5 h-3.5" /> Stockage en entrepôt</span>
              Produits réservés en entrepôt, facture à 30 jours.
            </p>
          </label>
        )}

        <div className="flex justify-between font-bold text-lg border-t pt-3">
          <span>Total</span>
          <span className="text-brand-600">{formatPrix(total())}</span>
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
          {chargement ? 'Traitement…' : mode === 'STRIPE' ? `Payer ${formatPrix(total())}` : 'Commander après facture'}
        </button>
        {items.some((i) => enStock(i.id) < i.quantity) && (
          <p className="text-xs text-red-500">Stock insuffisant sur un article : ajustez les quantités.</p>
        )}
      </div>
    </div>
  );
}
