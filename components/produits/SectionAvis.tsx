'use client';

// Section avis : affichage des étoiles/commentaires + formulaire de dépôt
import { useState } from 'react';
import { Star } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Avis {
  id: string; rating: number; comment: string; date: string; auteur: string;
}

export default function SectionAvis({ productId, avis, connecte }: { productId: string; avis: Avis[]; connecte: boolean }) {
  const router = useRouter();
  const [note, setNote] = useState(5);
  const [commentaire, setCommentaire] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');

  async function envoyerAvis(e: React.FormEvent) {
    e.preventDefault();
    setEnvoi(true);
    setErreur('');
    const res = await fetch('/api/avis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, rating: note, comment: commentaire }),
    });
    if (res.ok) router.refresh(); // recharge les avis côté serveur
    else setErreur((await res.json()).erreur ?? 'Erreur');
    setEnvoi(false);
  }

  return (
    <section className="mt-14 max-w-3xl">
      <h2 className="text-xl font-bold text-slate-900 mb-4">Avis clients ({avis.length})</h2>

      {/* Liste des avis */}
      <div className="space-y-4 mb-8">
        {avis.length === 0 && <p className="text-slate-500 text-sm">Aucun avis pour le moment. Soyez le premier !</p>}
        {avis.map((a) => (
          <div key={a.id} className="bg-white rounded-xl border p-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-accent-500">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className={`w-4 h-4 inline ${i < a.rating ? 'fill-current' : 'text-slate-300'}`} />
                ))}
              </span>
              <span className="font-semibold text-sm text-slate-900">{a.auteur}</span>
              <span className="text-xs text-slate-400 ml-auto">
                {new Date(a.date).toLocaleDateString('fr-FR')}
              </span>
            </div>
            <p className="text-sm text-slate-600">{a.comment}</p>
          </div>
        ))}
      </div>

      {/* Formulaire d'avis */}
      {connecte ? (
        <form onSubmit={envoyerAvis} className="bg-white rounded-xl border p-5 space-y-3">
          <h3 className="font-semibold text-slate-900">Donner mon avis</h3>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => setNote(n)}>
                <Star className={`w-7 h-7 ${n <= note ? 'text-accent-500 fill-current' : 'text-slate-300'}`} />
              </button>
            ))}
          </div>
          <textarea
            value={commentaire}
            onChange={(e) => setCommentaire(e.target.value)}
            rows={3}
            placeholder="Partagez votre expérience avec ce produit…"
            className="w-full p-3 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 outline-none"
          />
          {erreur && <p className="text-sm text-red-600">{erreur}</p>}
          <button
            disabled={envoi}
            className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition disabled:opacity-50"
          >
            {envoi ? 'Envoi…' : 'Publier mon avis'}
          </button>
        </form>
      ) : (
        <p className="text-sm text-slate-500">Connectez-vous pour laisser un avis.</p>
      )}
    </section>
  );
}
