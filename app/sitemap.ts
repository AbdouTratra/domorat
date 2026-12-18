// Sitemap dynamique : pages statiques + fiches produits
import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.domorat.com';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const statiques: MetadataRoute.Sitemap = [
    '',
    '/produits',
    '/marques',
    '/faq',
    '/contact',
    '/a-propos',
    '/livraison',
    '/retours',
    '/cgv',
    '/confidentialite',
    '/mentions-legales',
  ].map((chemin) => ({
    url: `${BASE}${chemin}`,
    lastModified: new Date(),
    changeFrequency: chemin === '' || chemin === '/produits' ? 'daily' : 'monthly',
    priority: chemin === '' ? 1 : 0.7,
  }));

  let produits: MetadataRoute.Sitemap = [];
  try {
    const rows = await prisma.product.findMany({
      select: { slug: true, createdAt: true },
      where: { stock: { gt: 0 } },
      take: 5000,
    });
    produits = rows.map((p) => ({
      url: `${BASE}/produits/${p.slug}`,
      lastModified: p.createdAt,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));
  } catch {
    // base indisponible (build local sans DB) : sitemap limité aux pages statiques
  }

  return [...statiques, ...produits];
}
