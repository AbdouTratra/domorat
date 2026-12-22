'use client';

// Formulaire connexion / inscription (onglets)
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Wrench } from 'lucide-react';

export default function FormulaireAuth({ suivant, auth0 = false }: { suivant: string; auth0?: boolean }) {
  const router = useRouter();
  const [onglet, setOnglet] = useState<'connexion' | 'inscription'>('connexion');
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState('');
  const [form, setForm] = useState({ nom: '', email: '', password: '' });

  const champ = 'w-full p-3 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 outline-none';

  async function soumettre(e: React.FormEvent) {
    e.preventDefault();
    setChargement(true);
    setErreur('');
    const res = await fetch(`/api/auth/${onglet === 'connexion' ? 'connexion' : 'inscription'}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(onglet === 'connexion' ? { email: form.email, password: form.password } : form),
    });
    if (res.ok) {
      router.push(suivant);
      router.refresh();
    } else {
      setErreur((await res.json()).erreur ?? 'Erreur');
    }
    setChargement(false);
  }

  if (auth0) {
    const destination = encodeURIComponent(suivant);
    return (
      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <div className="bg-brand-600 p-6 text-center text-white">
          <Wrench className="w-10 h-10 mx-auto mb-2" />
          <h1 className="text-xl font-bold">Domorat</h1>
          <p className="text-blue-100 text-sm">Connexion sécurisée par Auth0</p>
        </div>
        <div className="p-6 space-y-4">
          <a
            href={`/api/auth/auth0?suivant=${destination}`}
            className="block w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 rounded-xl transition text-center"
          >
            Se connecter avec Auth0
          </a>
          <a
            href={`/api/auth/auth0?suivant=${destination}&screen_hint=signup`}
            className="block w-full border border-brand-600 text-brand-700 hover:bg-brand-50 font-semibold py-3 rounded-xl transition text-center"
          >
            Créer un compte
          </a>
          <p className="text-xs text-slate-400 text-center">
            Vos identifiants sont saisis directement sur Auth0.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
      <div className="bg-brand-600 p-6 text-center text-white">
        <Wrench className="w-10 h-10 mx-auto mb-2" />
        <h1 className="text-xl font-bold">Domorat</h1>
        <p className="text-blue-100 text-sm">Connectez-vous ou créez votre compte</p>
      </div>

      <div className="flex border-b">
        {(['connexion', 'inscription'] as const).map((o) => (
          <button
            key={o}
            onClick={() => { setOnglet(o); setErreur(''); }}
            className={`flex-1 py-3 text-sm font-semibold transition ${
              onglet === o ? 'text-brand-700 border-b-2 border-brand-600 bg-brand-50' : 'text-slate-500'
            }`}
          >
            {o === 'connexion' ? 'Connexion' : 'Créer un compte'}
          </button>
        ))}
      </div>

      <form onSubmit={soumettre} className="p-6 space-y-4">
        {onglet === 'inscription' && (
          <input
            placeholder="Nom complet" required value={form.nom}
            onChange={(e) => setForm({ ...form, nom: e.target.value })} className={champ}
          />
        )}
        <input
          type="email" placeholder="Email" required value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} className={champ}
        />
        <input
          type="password" placeholder="Mot de passe" required minLength={8} value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} className={champ}
        />
        {erreur && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{erreur}</p>}
        <button
          disabled={chargement}
          className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 rounded-xl transition disabled:opacity-50"
        >
          {chargement ? '…' : onglet === 'connexion' ? 'Se connecter' : 'Créer mon compte'}
        </button>
        {onglet === 'connexion' && (
          <p className="text-xs text-slate-400 text-center">
            Démo : client@demo.fr / demo1234 (paiement après facture activé)
          </p>
        )}
      </form>
    </div>
  );
}
