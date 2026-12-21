// Fiche produit : images, specs, avis et sélecteur de mode de paiement
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Image from 'next/image';
import { prisma } from '@/lib/prisma';
import { utilisateurCourant } from '@/lib/auth';
import { calculRemise, formatPrix } from '@/lib/constants';
import { jsonLdFilAriane, jsonLdProduit, labelCategorie, urlBase, urlProduit } from '@/lib/seo';
import JsonLd from '@/components/seo/JsonLd';
import AjouterAuPanier from '@/components/produits/AjouterAuPanier';
import PaymentSelector from '@/components/produits/PaymentSelector';
import SectionAvis from '@/components/produits/SectionAvis';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const produit = await prisma.product.findUnique({ where: { slug: params.slug } });
  if (!produit) return { title: 'Produit introuvable — Domorat' };

  const description = produit.description.slice(0, 155);
  return {
    title: `${produit.nom} — ${produit.marque} — Domorat`,
    description,
    alternates: { canonical: urlProduit(produit.slug) },
    openGraph: {
      title: produit.nom,
      description,
      type: 'website',
      url: urlProduit(produit.slug),
      images: produit.images[0] ? [{ url: produit.images[0] }] : undefined,
    },
  };
}

export default async function FicheProduit({ params }: { params: { slug: string } }) {
  const produit = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: { reviews: { include: { user: { select: { nom: true } } }, orderBy: { date: 'desc' } } },
  });
  if (!produit) notFound();

  // L'utilisateur connecté et son éligibilité au paiement après facture
  const user = await utilisateurCourant();

  const noteMoyenne =
    produit.reviews.length > 0
      ? (produit.reviews.reduce((t, r) => t + r.rating, 0) / produit.reviews.length).toFixed(1)
      : null;

  const specs = produit.specs as Record<string, string>;
  const remise = calculRemise(produit.prix, produit.prixNormal);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Données structurées : prix + étoiles dans les résultats Google, fil d'Ariane */}
      <JsonLd data={jsonLdProduit({
        slug: produit.slug,
        nom: produit.nom,
        description: produit.description,
        marque: produit.marque,
        categorie: produit.categorie,
        prix: produit.prix,
        stock: produit.stock,
        images: produit.images,
        noteMoyenne: noteMoyenne ? parseFloat(noteMoyenne) : null,
        nbAvis: produit.reviews.length,
      })} />
      <JsonLd data={jsonLdFilAriane([
        { nom: 'Accueil', url: urlBase() },
        { nom: labelCategorie(produit.categorie), url: `${urlBase()}/produits?categorie=${produit.categorie}` },
        { nom: produit.nom },
      ])} />
      <div className="grid lg:grid-cols-2 gap-10">
        {/* Galerie image */}
        <div>
          <div className="relative aspect-square bg-slate-100 rounded-2xl overflow-hidden border">
            {produit.images[0] && (
              <Image src={produit.images[0]} alt={produit.nom} fill className="object-cover" priority />
            )}
          </div>
        </div>

        {/* Infos + achat */}
        <div>
          <p className="text-sm font-semibold text-brand-600 uppercase">{produit.marque}</p>
          <h1 className="text-3xl font-bold text-slate-900 mt-1">{produit.nom}</h1>

          {noteMoyenne && (
            <p className="text-sm text-slate-500 mt-2">
              <span className="text-accent-500">★★★★★</span> {noteMoyenne}/5 · {produit.reviews.length} avis
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 mt-4">
            <p className="text-3xl font-bold text-slate-900">{formatPrix(produit.prix)}</p>
            {produit.prixNormal && (
              <p className="text-sm text-slate-400 line-through">{formatPrix(produit.prixNormal)}</p>
            )}
            {remise > 0 && (
              <span className="bg-accent-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                -{remise} %
              </span>
            )}
          </div>

          <p className={`text-sm font-semibold mt-2 ${produit.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
            {produit.stock > 0 ? `✔ En stock (${produit.stock} disponibles)` : '✖ Rupture de stock'}
          </p>

          <p className="text-slate-600 mt-4 leading-relaxed">{produit.description}</p>

          {/* Spécifications techniques */}
          {Object.keys(specs).length > 0 && (
            <div className="mt-6 bg-slate-50 rounded-xl border p-4">
              <h3 className="font-semibold text-slate-900 text-sm mb-2">Caractéristiques techniques</h3>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
                {Object.entries(specs).map(([cle, valeur]) => (
                  <div key={cle} className="flex justify-between border-b border-slate-200 py-1">
                    <dt className="text-slate-500">{cle}</dt>
                    <dd className="font-medium text-slate-800">{valeur}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Ajout au panier + sélecteur de paiement */}
          <div className="mt-6 space-y-4">
            <AjouterAuPanier produit={{
              id: produit.id, slug: produit.slug, nom: produit.nom,
              prix: parseFloat(String(produit.prix)), image: produit.images[0] ?? null, stock: produit.stock,
            }} />

            {/* Livrable 3 : choix entre Stripe, PayPal et virement après facture (+ stockage) */}
            <PaymentSelector
              produit={{ id: produit.id, nom: produit.nom, prix: parseFloat(String(produit.prix)), stock: produit.stock }}
              connecte={!!user}
            />
          </div>
        </div>
      </div>

      {/* Avis clients (notes + commentaires) */}
      <SectionAvis
        productId={produit.id}
        avis={produit.reviews.map((r) => ({
          id: r.id, rating: r.rating, comment: r.comment, date: r.date.toISOString(), auteur: r.user.nom,
        }))}
        connecte={!!user}
      />
    </div>
  );
}
