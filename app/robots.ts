// robots.txt : autorise l'indexation, bloque les espaces client et API
import type { MetadataRoute } from 'next';

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.domorat.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/compte', '/commande'],
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
  };
}
