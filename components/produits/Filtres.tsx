'use client';

// Panneau de filtres : catégorie, marque, fourchette de prix
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { CATEGORIES } from '@/lib/constants';

interface Props {
  marques: string[];
  params: { categorie?: string; marque?: string; prixMin?: string; prixMax?: string };
}

export default function Filtres({ marques, params }: Props) {
  const router = useRouter();
  const [categorie, setCategorie] = useState(params.categorie ?? '');
  const [marque, setMarque] = useState(params.marque ?? '');
  const [prixMin, setPrixMin] = useState(params.prixMin ?? '');
  const [prixMax, setPrixMax] = useState(params.prixMax ?? '');

  function appliquer() {
    const sp = new URLSearchParams();
    if (categorie) sp.set('categorie', categorie);
    if (marque) sp.set('marque', marque);
    if (prixMin) sp.set('prixMin', prixMin);
    if (prixMax) sp.set('prixMax', prixMax);
    router.push(`/produits?${sp.toString()}`);
  }

  const champ = 'w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 outline-none';

  return (
    <aside className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5 h-fit">
      <h2 className="font-bold text-slate-900">Filtres</h2>

      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">Catégorie</label>
        <select value={categorie} onChange={(e) => setCategorie(e.target.value)} className={champ}>
          <option value="">Toutes</option>
          {CATEGORIES.map((c) => <option key={c.valeur} value={c.valeur}>{c.label}</option>)}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">Marque</label>
        <select value={marque} onChange={(e) => setMarque(e.target.value)} className={champ}>
          <option value="">Toutes</option>
          {marques.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">Prix (€)</label>
        <div className="flex gap-2">
          <input type="number" placeholder="Min" value={prixMin} onChange={(e) => setPrixMin(e.target.value)} className={champ} />
          <input type="number" placeholder="Max" value={prixMax} onChange={(e) => setPrixMax(e.target.value)} className={champ} />
        </div>
      </div>

      <button
        onClick={appliquer}
        className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 rounded-xl transition"
      >
        Appliquer les filtres
      </button>
    </aside>
  );
}
