// Données structurées schema.org (JSON-LD) — extraits enrichis dans Google
// (étoiles, prix, stock, FAQ dépliable, fil d'Ariane, sitelinks de recherche).
// Référence : https://developers.google.com/search/docs/appearance/structured-data
import { Categorie } from '@prisma/client';
import { CATEGORIES } from '@/lib/constants';

/** URL de base du site (canonical, JSON-LD, sitemap). */
export function urlBase(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? 'https://www.domorat.com';
}

export function urlProduit(slug: string): string {
  return `${urlBase()}/produits/${slug}`;
}

/** Logo public du site (pour Organization et les résultats enrichis). */
export function urlLogo(): string {
  return `${urlBase()}/brand/logo-domorat-compact.svg`;
}

/** JSON-LD Organization : logo, contact, réseaux — affiché dans le panneau de connaissance Google. */
export function jsonLdOrganisation() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Domorat',
    url: urlBase(),
    logo: urlLogo(),
    description:
      'Boutique en ligne pour la maison et le bricolage : électronique, outillage, déco, literie, cuisine, électroménager, climatisation.',
  };
}

/** JSON-LD WebSite avec SearchAction : boîte de recherche dans les résultats Google (sitelinks). */
export function jsonLdSiteWeb() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Domorat',
    url: urlBase(),
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${urlBase()}/produits?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };
}

export type ProduitSeo = {
  slug: string;
  nom: string;
  description: string;
  marque: string;
  categorie: Categorie;
  prix: unknown; // Prisma.Decimal
  stock: number;
  images: string[];
  noteMoyenne: number | null;
  nbAvis: number;
};

/** JSON-LD Product : prix, disponibilité, note — active les étoiles et le prix dans les résultats. */
export function jsonLdProduit(produit: ProduitSeo) {
  const stockDispo = produit.stock > 0;
  const json: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: produit.nom,
    description: produit.description,
    sku: produit.slug,
    brand: { '@type': 'Brand', name: produit.marque },
    offers: {
      '@type': 'Offer',
      url: urlProduit(produit.slug),
      priceCurrency: 'EUR',
      price: parseFloat(String(produit.prix)).toFixed(2),
      availability: stockDispo ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  };
  if (produit.images.length > 0) {
    json.image = produit.images.map((i) => (i.startsWith('http') ? i : `${urlBase()}${i}`));
  }
  // Google exige au moins 1 avis pour un aggregateRating valide
  if (produit.noteMoyenne !== null && produit.nbAvis > 0) {
    json.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: produit.noteMoyenne.toFixed(1),
      reviewCount: produit.nbAvis,
    };
  }
  return json;
}

export function labelCategorie(categorie: Categorie): string {
  return CATEGORIES.find((c) => c.valeur === categorie)?.label ?? categorie;
}

/** JSON-LD BreadcrumbList : fil d'Ariane affiché dans les résultats de recherche. */
export function jsonLdFilAriane(etapes: { nom: string; url?: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: etapes.map((e, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: e.nom,
      ...(e.url ? { item: e.url } : {}),
    })),
  };
}

/** JSON-LD FAQPage : rend la FAQ dépliable directement dans les résultats Google. */
export function jsonLdFaq(questions: { q: string; r: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map((q) => ({
      '@type': 'Question',
      name: q.q,
      acceptedAnswer: { '@type': 'Answer', text: q.r },
    })),
  };
}
