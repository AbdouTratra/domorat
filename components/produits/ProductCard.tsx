// Carte produit réutilisable (catalogue, accueil, résultats de recherche)
import Link from 'next/link';
import Image from 'next/image';
import { calculRemise, formatPrix } from '@/lib/constants';

interface Props {
  produit: {
    id: string; slug: string; nom: string; marque: string;
    prix: string | number | { toString(): string };
    prixNormal?: string | number | { toString(): string } | null;
    images: string[]; stock: number;
  };
}

export default function ProductCard({ produit }: Props) {
  const rupture = produit.stock === 0;
  const remise = calculRemise(produit.prix, produit.prixNormal);
  return (
    <Link
      href={`/produits/${produit.slug}`}
      className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl transition"
    >
      <div className="relative aspect-[4/3] bg-slate-100">
        {produit.images[0] && (
          <Image src={produit.images[0]} alt={produit.nom} fill className="object-cover group-hover:scale-105 transition duration-300" />
        )}
        {rupture && (
          <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
            Rupture de stock
          </span>
        )}
        {remise > 0 && (
          <span className="absolute top-3 right-3 bg-accent-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
            -{remise} %
          </span>
        )}
      </div>
      <div className="p-4">
        <p className="text-xs text-slate-400 font-medium uppercase">{produit.marque}</p>
        <h3 className="font-semibold text-sm text-slate-900 line-clamp-2 mb-2">{produit.nom}</h3>
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <p className="text-lg font-bold text-brand-600">{formatPrix(produit.prix)}</p>
          {produit.prixNormal && (
            <p className="text-xs text-slate-400 line-through">{formatPrix(produit.prixNormal)}</p>
          )}
        </div>
      </div>
    </Link>
  );
}
