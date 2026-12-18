'use client';

// Bouton d'ajout au panier avec retour visuel
import { useState } from 'react';
import { ShoppingCart, Check } from 'lucide-react';
import { usePanier } from '@/lib/panier';

interface Props {
  produit: { id: string; slug: string; nom: string; prix: number; image: string | null; stock: number };
}

export default function AjouterAuPanier({ produit }: Props) {
  const { ajouter, setOuvert } = usePanier();
  const [ajoute, setAjoute] = useState(false);

  function gererClic() {
    ajouter({ id: produit.id, slug: produit.slug, nom: produit.nom, prix: produit.prix, image: produit.image });
    setAjoute(true);
    setOuvert(true); // ouvre le panier latéral
    setTimeout(() => setAjoute(false), 2000);
  }

  return (
    <button
      onClick={gererClic}
      disabled={produit.stock === 0}
      className={`w-full flex items-center justify-center gap-2 font-bold py-4 rounded-xl transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed ${
        ajoute ? 'bg-green-600 text-white' : 'bg-brand-600 hover:bg-brand-700 text-white'
      }`}
    >
      {ajoute ? <Check className="w-5 h-5" /> : <ShoppingCart className="w-5 h-5" />}
      {produit.stock === 0 ? 'Indisponible' : ajoute ? 'Ajouté au panier !' : 'Ajouter au panier'}
    </button>
  );
}
