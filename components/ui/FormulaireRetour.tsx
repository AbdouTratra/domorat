'use client';

// Formulaire de demande de retour : choisit la commande + motif,
// crée la demande via POST /api/retours (un bon de retour est généré côté API)
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function FormulaireRetour({ commandes }: { commandes: { id: string; reference: string }[] }) {
  const router = useRouter();
  const [orderId, setOrderId] = useState(commandes[0]?.id ?? '');
  const [motif, setMotif] = useState('');
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState('');

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setChargement(true);
    setErreur('');
    const res = await fetch('/api/retours', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, reason: motif }),
    });
    if (res.ok) router.refresh();
    else setErreur((await res.json()).erreur ?? 'Erreur');
    setChargement(false);
  }

  return (
    <form onSubmit={envoyer} className="bg-white rounded-2xl border p-6 space-y-4">
      <h2 className="font-bold text-slate-900">Demander un retour</h2>
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">Commande concernée</label>
        <select
          value={orderId}
          onChange={(e) => setOrderId(e.target.value)}
          className="w-full p-3 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 outline-none"
        >
          {commandes.map((c) => (
            <option key={c.id} value={c.id}>Commande {c.reference}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">Motif du retour</label>
        <textarea
          value={motif}
          onChange={(e) => setMotif(e.target.value)}
          rows={3}
          required
          placeholder="Ex : produit défectueux, taille inadaptée…"
          className="w-full p-3 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 outline-none"
        />
      </div>
      {erreur && <p className="text-sm text-red-600">{erreur}</p>}
      <button
        disabled={chargement}
        className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition disabled:opacity-50"
      >
        {chargement ? 'Envoi…' : 'Demander le retour'}
      </button>
    </form>
  );
}
