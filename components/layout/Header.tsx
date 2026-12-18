'use client';

// En-tête : logo, barre de recherche intelligente, panier et compte
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Search, ShoppingCart, User, Wrench, Menu } from 'lucide-react';
import { usePanier } from '@/lib/panier';
import { CATEGORIES } from '@/lib/constants';

export default function Header() {
  const router = useRouter();
  const [recherche, setRecherche] = useState('');
  const [menuMobile, setMenuMobile] = useState(false);
  const { nbArticles, setOuvert } = usePanier();

  function lancerRecherche(e: React.FormEvent) {
    e.preventDefault();
    router.push(`/produits?q=${encodeURIComponent(recherche)}`);
  }

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 flex items-center gap-4 h-16">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="w-9 h-9 bg-brand-600 rounded-lg flex items-center justify-center text-white">
            <Wrench className="w-5 h-5" />
          </div>
          <span className="text-lg font-bold text-slate-900 hidden sm:block">Domorat</span>
        </Link>

        {/* Recherche intelligente (redirige vers le catalogue filtré) */}
        <form onSubmit={lancerRecherche} className="flex-1 max-w-2xl hidden md:flex">
          <div className="relative w-full">
            <Search className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
            <input
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher un produit, une marque…"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none text-sm"
            />
          </div>
        </form>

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
