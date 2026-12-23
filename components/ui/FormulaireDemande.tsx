'use client';

import { useState } from 'react';
import { AlertCircle, CheckCircle2, Send } from 'lucide-react';

const CHAMP = 'w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-500';
const FORMSPREE_ENDPOINT = process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT;

export default function FormulaireDemande() {
  const [form, setForm] = useState({ nom: '', email: '', message: '' });
  const [chargement, setChargement] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'succes' | 'erreur'; texte: string } | null>(null);

  function modifier(champ: keyof typeof form, valeur: string) {
    setForm((actuel) => ({ ...actuel, [champ]: valeur }));
  }

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setChargement(true);
    setFeedback(null);
    try {
      const res = await fetch(FORMSPREE_ENDPOINT ?? '/api/demandes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(FORMSPREE_ENDPOINT ? { ...form, _subject: 'Nouvelle demande Domorat' } : form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.erreur ?? data.error ?? 'Envoi impossible.');
      setFeedback({
        type: 'succes',
        texte: FORMSPREE_ENDPOINT ? 'Votre demande a été envoyée par e-mail.' : data.message ?? 'Demande enregistrée.',
      });
      setForm({ nom: '', email: '', message: '' });
    } catch (error) {
      setFeedback({ type: 'erreur', texte: error instanceof Error ? error.message : 'Envoi impossible.' });
    } finally {
      setChargement(false);
    }
  }

  return (
    <section className="bg-white rounded-2xl border p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">Faire une demande test</h2>
      <p className="text-sm text-slate-500 mb-5">
        {FORMSPREE_ENDPOINT
          ? 'Votre demande sera envoyée par e-mail via Formspree.'
          : 'Créez une demande de contact pour la consulter ensuite dans l’administration.'}
      </p>
      <form onSubmit={envoyer} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="demande-nom" className="block text-sm font-medium text-slate-700 mb-1">Nom</label>
            <input
              id="demande-nom"
              value={form.nom}
              onChange={(e) => modifier('nom', e.target.value)}
              required
              maxLength={120}
              autoComplete="name"
              className={CHAMP}
              placeholder="Votre nom"
            />
          </div>
          <div>
            <label htmlFor="demande-email" className="block text-sm font-medium text-slate-700 mb-1">E-mail</label>
            <input
              id="demande-email"
              type="email"
              value={form.email}
              onChange={(e) => modifier('email', e.target.value)}
              required
              maxLength={254}
              autoComplete="email"
              className={CHAMP}
              placeholder="vous@exemple.fr"
            />
          </div>
        </div>
        <div>
          <label htmlFor="demande-message" className="block text-sm font-medium text-slate-700 mb-1">Message</label>
          <textarea
            id="demande-message"
            value={form.message}
            onChange={(e) => modifier('message', e.target.value)}
            required
            maxLength={5000}
            rows={5}
            className={CHAMP}
            placeholder="Décrivez votre demande test…"
          />
        </div>
        {feedback && (
          <p className={`flex items-center gap-2 text-sm ${feedback.type === 'succes' ? 'text-green-700' : 'text-red-600'}`}>
            {feedback.type === 'succes' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {feedback.texte}
          </p>
        )}
        <button
          type="submit"
          disabled={chargement}
          className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-semibold px-5 py-3 rounded-xl transition"
        >
          <Send className="w-4 h-4" />
          {chargement ? 'Envoi…' : FORMSPREE_ENDPOINT ? 'Envoyer la demande' : 'Envoyer la demande test'}
        </button>
      </form>
    </section>
  );
}
