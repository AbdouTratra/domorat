'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';

export type CommandeRelance = {
  id: string;
  reference: string;
  nomClient: string;
  emailClient: string;
  statut: string;
  date: string;
  total: string;
  articles: { id: string; nom: string; quantite: number }[];
};

export default function FormulaireRelance({ commande }: { commande: CommandeRelance }) {
  const [sujet, setSujet] = useState(`Suivi de votre commande ${commande.reference}`);
  const [corps, setCorps] = useState(
    `Bonjour ${commande.nomClient},\n\nJe me permets de faire suite à votre commande ${commande.reference}.\n\nCordialement,\nL’équipe Domorat`,
  );
  const [confirmation, setConfirmation] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState('');
  const [succes, setSucces] = useState(false);

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setErreur('');
    setSucces(false);
    if (!confirmation) {
      setErreur('Veuillez confirmer l’envoi avant de continuer.');
      return;
    }
    setChargement(true);
    try {
      const res = await fetch('/api/admin/relances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: commande.id, subject: sujet, message: corps, confirmation }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erreur ?? 'L’envoi a échoué.');
      setSucces(true);
      setConfirmation(false);
    } catch (e) {
      setErreur(e instanceof Error ? e.message : 'L’envoi a échoué.');
    } finally {
      setChargement(false);
    }
  }

  return (
    <form onSubmit={envoyer} className="bg-white rounded-2xl border p-5 space-y-4">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Préparer une relance</h2>
        <p className="text-sm text-slate-500">Commande {commande.reference} · {commande.nomClient}</p>
      </div>
      <dl className="grid grid-cols-2 gap-3 text-sm bg-slate-50 rounded-xl p-4">
        <div><dt className="text-slate-500">E-mail</dt><dd className="font-medium break-all">{commande.emailClient}</dd></div>
        <div><dt className="text-slate-500">Statut</dt><dd className="font-medium">{commande.statut}</dd></div>
        <div><dt className="text-slate-500">Date</dt><dd className="font-medium">{commande.date}</dd></div>
        <div><dt className="text-slate-500">Total</dt><dd className="font-medium">{commande.total}</dd></div>
      </dl>
      {commande.articles.length > 0 && (
        <ul className="text-sm text-slate-600 space-y-1">
          {commande.articles.map((article) => <li key={article.id}>{article.quantite} × {article.nom}</li>)}
        </ul>
      )}
      <label className="block text-sm font-medium text-slate-700">
        Objet
        <input value={sujet} onChange={(e) => setSujet(e.target.value)} maxLength={150} required className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-brand-500" />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Message
        <textarea value={corps} onChange={(e) => setCorps(e.target.value)} maxLength={5000} required rows={8} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-brand-500" />
      </label>
      <label className="flex items-start gap-2 text-sm text-slate-700">
        <input type="checkbox" checked={confirmation} onChange={(e) => setConfirmation(e.target.checked)} className="mt-1" />
        <span>Je confirme l’envoi de cet e-mail à <strong>{commande.emailClient}</strong> depuis l’adresse professionnelle configurée.</span>
      </label>
      {erreur && <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3">{erreur}</p>}
      {succes && <p className="text-sm text-green-700 bg-green-50 rounded-lg p-3">E-mail de relance envoyé.</p>}
      <button type="submit" disabled={chargement || !confirmation} className="w-full bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2">
        <Send className="w-4 h-4" /> {chargement ? 'Envoi…' : 'Envoyer la relance'}
      </button>
    </form>
  );
}
