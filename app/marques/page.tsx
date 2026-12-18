// Page marques : liste des marques du catalogue, chacune renvoyant vers le catalogue filtré
import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Nos marques — Domorat',
  description: 'Découvrez toutes les marques disponibles sur Domorat : high-tech, électroménager, bricolage, mobilier et plus.',
};

export default async function PageMarques() {
  const produits = await prisma.product.findMany({ select: { marque: true, categorie: true }, where: { stock: { gt: 0 } } });
  const parMarque = new Map<string, number>();
  for (const p of produits) {
    parMarque.set(p.marque, (parMarque.get(p.marque) ?? 0) + 1);
  }
  const marques = [...parMarque.entries()].sort((a, b) => a[0].localeCompare(b[0]));

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Nos marques</h1>
      <p className="text-slate-500 mb-8">
        {marques.length} marque{marques.length > 1 ? 's' : ''} disponible{marques.length > 1 ? 's' : ''} dans notre catalogue.
        Cliquez sur une marque pour voir tous ses produits.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {marques.map(([marque, nb]) => (
          <Link
            key={marque}
            href={`/produits?marque=${encodeURIComponent(marque)}`}
            className="group bg-white rounded-2xl border border-slate-200 hover:border-brand-600 hover:shadow-lg transition p-5 text-center"
          >
            <p className="font-bold text-slate-900 group-hover:text-brand-600">{marque}</p>
            <p className="text-xs text-slate-500 mt-1">{nb} produit{nb > 1 ? 's' : ''}</p>
          </Link>
        ))}
        {marques.length === 0 && (
          <p className="text-slate-500">Aucune marque disponible pour le moment.</p>
        )}
      </div>
    </div>
  );
}
