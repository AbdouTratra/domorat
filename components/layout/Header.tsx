'use client';

// En-tête : logo, barre de recherche intelligente (auto-complétion), panier et compte
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Search, ShoppingCart, User, Menu } from 'lucide-react';
import { usePanier } from '@/lib/panier';
import { CATEGORIES } from '@/lib/constants';

type Suggestion = { id: string; slug: string; nom: string; marque: string; prix: number; image: string | null };

export default function Header() {
  const router = useRouter();
  const [recherche, setRecherche] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [suggestionsOuvertes, setSuggestionsOuvertes] = useState(false);
  const [menuMobile, setMenuMobile] = useState(false);
  const { nbArticles, setOuvert } = usePanier();
  const boiteSuggestions = useRef<HTMLDivElement>(null);

  // Auto-complétion : requête différée (debounce 250 ms) vers /api/recherche/suggestions
  useEffect(() => {
    if (recherche.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const minuteur = setTimeout(async () => {
      try {
        const res = await fetch(`/api/recherche/suggestions?q=${encodeURIComponent(recherche.trim())}`);
        const data = await res.json();
        setSuggestions(data.resultats ?? []);
        setSuggestionsOuvertes(true);
      } catch {
        setSuggestions([]);
      }
    }, 250);
    return () => clearTimeout(minuteur);
  }, [recherche]);

  // Ferme les suggestions au clic en dehors de la boîte
  useEffect(() => {
    function cliquerAilleurs(e: MouseEvent) {
      if (boiteSuggestions.current && !boiteSuggestions.current.contains(e.target as Node)) {
        setSuggestionsOuvertes(false);
      }
    }
    document.addEventListener('mousedown', cliquerAilleurs);
    return () => document.removeEventListener('mousedown', cliquerAilleurs);
  }, []);

  function lancerRecherche(e: React.FormEvent) {
    e.preventDefault();
    setSuggestionsOuvertes(false);
    router.push(`/produits?q=${encodeURIComponent(recherche)}`);
  }

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 flex items-center gap-4 h-16">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <img src="/brand/logo-domorat-compact.svg" alt="Logo Domorat" width={36} height={36} />
          <span className="text-lg font-bold text-slate-900 hidden sm:block">Domorat</span>
        </Link>

        {/* Recherche intelligente avec auto-complétion (Meilisearch ou repli SQL) */}
        <div ref={boiteSuggestions} className="relative flex-1 max-w-2xl hidden md:block">
          <form onSubmit={lancerRecherche}>
            <div className="relative w-full">
              <Search className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
              <input
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                onFocus={() => suggestions.length > 0 && setSuggestionsOuvertes(true)}
                onKeyDown={(e) => e.key === 'Escape' && setSuggestionsOuvertes(false)}
                placeholder="Rechercher un produit, une marque…"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none text-sm"
              />
            </div>
          </form>
          {suggestionsOuvertes && suggestions.length > 0 && (
            <ul className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-50">
              {suggestions.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSuggestionsOuvertes(false);
                      router.push(`/produits/${s.slug}`);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-brand-50 text-left"
                  >
                    {s.image && <img src={s.image} alt="" className="w-9 h-9 rounded-lg object-cover bg-slate-100" />}
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm font-medium text-slate-900 truncate">{s.nom}</span>
                      <span className="block text-xs text-slate-500">{s.marque}</span>
                    </span>
                    <span className="text-sm font-semibold text-brand-600">{s.prix.toFixed(2)} €</span>
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={lancerRecherche}
                  className="w-full px-3 py-2 text-xs text-brand-600 hover:bg-brand-50 text-left font-semibold"
                >
                  Voir tous les résultats pour « {recherche} »
                </button>
              </li>
            </ul>
          )}
        </div>

        {/* Compte + panier */}
        <div className="flex items-center gap-2 ml-auto">
          <Link
            href="/compte"
            className="flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-brand-600 px-3 py-2"
          >
            <User className="w-5 h-5" /> <span className="hidden sm:inline">Mon compte</span>
          </Link>
          <button
            onClick={() => setOuvert(true)}
            className="relative flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition"
          >
            <ShoppingCart className="w-5 h-5" />
            <span className="hidden sm:inline">Panier</span>
            {nbArticles() > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-accent-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {nbArticles()}
              </span>
            )}
          </button>
          <button className="md:hidden p-2" onClick={() => setMenuMobile((v) => !v)}>
            <Menu className="w-6 h-6 text-slate-600" />
          </button>
        </div>
      </div>

      {/* Navigation catégories */}
      <nav className="border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 flex gap-1 overflow-x-auto py-1.5 text-sm">
          {CATEGORIES.map((c) => (
            <Link
              key={c.valeur}
              href={`/produits?categorie=${c.valeur}`}
              className="whitespace-nowrap px-3 py-1.5 rounded-lg text-slate-600 hover:bg-brand-50 hover:text-brand-700 font-medium"
            >
              {c.label}
            </Link>
          ))}
          <Link href="/marques" className="whitespace-nowrap px-3 py-1.5 rounded-lg text-brand-600 hover:bg-brand-50 font-semibold">
            Nos marques
          </Link>
          <Link href="/blog" className="whitespace-nowrap px-3 py-1.5 rounded-lg text-slate-600 hover:bg-brand-50 hover:text-brand-700 font-medium">
            Blog
          </Link>
          <Link href="/faq" className="whitespace-nowrap px-3 py-1.5 rounded-lg text-slate-600 hover:bg-brand-50 hover:text-brand-700 font-medium">
            Aide / FAQ
          </Link>
          <Link href="/contact" className="whitespace-nowrap px-3 py-1.5 rounded-lg text-slate-600 hover:bg-brand-50 hover:text-brand-700 font-medium">
            Contact
          </Link>
        </div>
      </nav>
    </header>
  );
}
