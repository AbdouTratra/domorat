// Flux RSS du blog : /blog/rss.xml — utile pour les lecteurs de flux et l'indexation
import { listerArticles } from '@/lib/blog';
import { urlBase } from '@/lib/seo';

export const dynamic = 'force-static';

export function GET() {
  const articles = listerArticles();

  const items = articles
    .map(
      (a) => `    <item>
      <title>${a.titre.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</title>
      <link>${urlBase()}/blog/${a.slug}</link>
      <guid isPermaLink="true">${urlBase()}/blog/${a.slug}</guid>
      <description>${a.description.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</description>
      <pubDate>${new Date(a.date).toUTCString()}</pubDate>
    </item>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Blog Domorat</title>
    <link>${urlBase()}/blog</link>
    <description>Guides d'achat et conseils pour la maison : bricolage, climatisation, économies d'énergie.</description>
    <language>fr</language>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
