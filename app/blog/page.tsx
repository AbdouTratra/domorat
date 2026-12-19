// Index du blog : liste des articles, du plus récent au plus ancien
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { CalendarDays, Tag } from 'lucide-react';
import { listerArticles } from '@/lib/blog';
import { urlBase } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Blog — Conseils maison, bricolage et climatisation — Domorat',
  description:
    'Guides d\'achat, conseils pratiques et astuces pour la maison : bricolage, climatisation, économies d\'énergie. Rédigés par l\'équipe Domorat.',
  alternates: { canonical: `${urlBase()}/blog` },
};

export default function PageBlog() {
  const articles = listerArticles();

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Le blog Domorat</h1>
      <p className="text-slate-500 mb-8">
        Guides d'achat et conseils pratiques pour équiper et améliorer votre maison.
      </p>

      {articles.length === 0 ? (
        <p className="text-slate-500">Les premiers articles arrivent bientôt.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {articles.map((a) => (
            <Link
              key={a.slug}
              href={`/blog/${a.slug}`}
              className="group bg-white rounded-2xl border overflow-hidden hover:shadow-lg transition"
            >
              {a.image && (
                <div className="relative aspect-[2/1] bg-slate-100">
                  <Image src={a.image} alt={a.titre} fill className="object-cover group-hover:scale-105 transition duration-300" />
                </div>
              )}
              <div className="p-5">
                <h2 className="font-bold text-slate-900 group-hover:text-brand-600 transition">{a.titre}</h2>
                <p className="text-sm text-slate-500 mt-2 line-clamp-2">{a.description}</p>
                <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <CalendarDays className="w-3.5 h-3.5" />
                    {new Date(a.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                  {a.tags.length > 0 && (
                    <span className="flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5" /> {a.tags[0]}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
