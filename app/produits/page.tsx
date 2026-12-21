// Catalogue : recherche, filtres (catégorie, marque, prix) et tri
import { prisma } from '@/lib/prisma';
import ProductCard from '@/components/produits/ProductCard';
import { CATEGORIES, PROMOTIONS_VARIABLES } from '@/lib/constants';
import Filtres from '@/components/produits/Filtres';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: { q?: string; categorie?: string; marque?: string; prixMin?: string; prixMax?: string };
}

export default async function Catalogue({ searchParams }: Props) {
  const { q, categorie, marque, prixMin, prixMax } = searchParams;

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
  const promotionsVariables = !q
    ? PROMOTIONS_VARIABLES.filter((p) => !categorie || p.categorie === categorie)
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">
        {q ? `Résultats pour « ${q} »` : CATEGORIES.find((c) => c.valeur === categorie)?.label ?? 'Tout le catalogue'}
      </h1>
      <p className="text-slate-500 text-sm mb-6">{produits.length} produit(s) trouvé(s)</p>

      {promotionsVariables.length > 0 && (
        <section className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-bold text-slate-900">Promotions spéciales</h2>
            <span className="text-xs font-semibold text-amber-700">Offres variables</span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {promotionsVariables.map((promo) => (
              <div key={promo.titre} className="bg-white rounded-xl border p-4">
                <p className="text-xs text-slate-400 font-medium uppercase">
                  {CATEGORIES.find((c) => c.valeur === promo.categorie)?.label}
                </p>
                <h3 className="font-semibold text-sm text-slate-900 mt-1">{promo.titre}</h3>
                <p className="text-lg font-bold text-accent-600 mt-2">{promo.detail}</p>
                <p className="text-xs text-slate-500 mt-1">{promo.precision}</p>
              </div>
            ))}
          </div>
        </section>
      )}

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
