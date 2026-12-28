// Catalogue : recherche, filtres (catégorie, marque, prix) et tri
import { prisma } from '@/lib/prisma';
import ProductCard from '@/components/produits/ProductCard';
import { CATEGORIES } from '@/lib/constants';
import Filtres from '@/components/produits/Filtres';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ q?: string; categorie?: string; marque?: string; prixMin?: string; prixMax?: string }>;
}

export default async function Catalogue({ searchParams }: Props) {
  const { q, categorie, marque, prixMin, prixMax } = await searchParams;

  const produits = await prisma.product.findMany({
    where: {
      AND: [
        q
          ? {
              OR: [
                { nom: { contains: q, mode: 'insensitive' } },
                { description: { contains: q, mode: 'insensitive' } },
                { marque: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {},
        categorie ? { categorie: categorie as never } : {},
        marque ? { marque } : {},
        prixMin || prixMax
          ? { prix: { gte: prixMin ? parseFloat(prixMin) : undefined, lte: prixMax ? parseFloat(prixMax) : undefined } }
          : {},
      ],
    },
    orderBy: { createdAt: 'desc' },
  });

  const marques = [...new Set((await prisma.product.findMany({ select: { marque: true } })).map((p) => p.marque))].sort();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">
        {q ? `Résultats pour « ${q} »` : CATEGORIES.find((c) => c.valeur === categorie)?.label ?? 'Tout le catalogue'}
      </h1>
      <p className="text-slate-500 text-sm mb-6">{produits.length} produit(s) trouvé(s)</p>

      <div className="grid lg:grid-cols-[260px_1fr] gap-8">
        {/* Colonne filtres */}
        <Filtres marques={marques} params={{ categorie, marque, prixMin, prixMax }} />

        {/* Grille produits */}
        {produits.length === 0 ? (
          <p className="text-slate-500">Aucun produit ne correspond à votre recherche.</p>
        ) : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {produits.map((p) => <ProductCard key={p.id} produit={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
