// Recherche instantanée Meilisearch (https://meilisearch.com)
// Variables d'environnement :
//   MEILISEARCH_HOST     — ex. https://meilisearch.exemple.com (si absente : repli
//                          automatique sur la recherche SQL Prisma)
//   MEILISEARCH_API_KEY  — clé API (clé admin pour l'indexation, clé de recherche côté client)
import { Meilisearch } from 'meilisearch';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export const INDEX_PRODUITS = 'produits';

/** Client Meilisearch, ou null si non configuré (repli SQL). */
export function clientMeili(): InstanceType<typeof Meilisearch> | null {
  const host = process.env.MEILISEARCH_HOST;
  if (!host) return null;
  return new Meilisearch({ host, apiKey: process.env.MEILISEARCH_API_KEY ?? '' });
}

/** Indexe (ou réindexe) tout le catalogue dans Meilisearch. */
export async function indexerProduits(): Promise<number> {
  const meili = clientMeili();
  if (!meili) throw new Error('MEILISEARCH_HOST non configuré.');

  const index = meili.index(INDEX_PRODUITS);
  await index.updateSettings({
    searchableAttributes: ['nom', 'marque', 'description', 'categorie'],
    sortableAttributes: ['prix', 'createdAt'],
  });

  const produits = await prisma.product.findMany({
    select: { id: true, slug: true, nom: true, marque: true, description: true, categorie: true, prix: true, images: true, stock: true },
  });
  const documents = produits.map((p) => ({ ...p, prix: parseFloat(String(p.prix)) }));
  await index.addDocuments(documents, { primaryKey: 'id' });
  return documents.length;
}

export type Suggestion = {
  id: string;
  slug: string;
  nom: string;
  marque: string;
  prix: number;
  image: string | null;
};

/** Suggestions d'auto-complétion : Meilisearch si configuré, sinon repli SQL. */
export async function suggestions(q: string, limite = 6): Promise<Suggestion[]> {
  const requete = q.trim();
  if (requete.length < 2) return [];

  const meili = clientMeili();
  if (meili) {
    try {
      const resultat = await meili.index(INDEX_PRODUITS).search(requete, { limit: limite });
      return (resultat.hits as (Suggestion & { images: string[] })[]).map((h) => ({
        id: h.id,
        slug: h.slug,
        nom: h.nom,
        marque: h.marque,
        prix: h.prix,
        image: h.images?.[0] ?? null,
      }));
    } catch (erreur) {
      console.error('[meilisearch:echec]', erreur); // repli SQL ci-dessous
    }
  }

  const where: Prisma.ProductWhereInput = {
    OR: [
      { nom: { contains: requete, mode: 'insensitive' } },
      { marque: { contains: requete, mode: 'insensitive' } },
      { description: { contains: requete, mode: 'insensitive' } },
    ],
  };
  const produits = await prisma.product.findMany({ where, take: limite, orderBy: { createdAt: 'desc' } });
  return produits.map((p) => ({
    id: p.id,
    slug: p.slug,
    nom: p.nom,
    marque: p.marque,
    prix: parseFloat(String(p.prix)),
    image: p.images?.[0] ?? null,
  }));
}
