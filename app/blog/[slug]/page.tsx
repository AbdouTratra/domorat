// Article de blog : rendu MDX + métadonnées SEO + JSON-LD BlogPosting
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { CalendarDays, Tag, ArrowLeft } from 'lucide-react';
import { compileMDX } from 'next-mdx-remote/rsc';
import { notFound } from 'next/navigation';
import { listerArticles, lireArticle } from '@/lib/blog';
import { jsonLdFilAriane, urlBase } from '@/lib/seo';
import JsonLd from '@/components/seo/JsonLd';

export const dynamic = 'force-static';

export function generateStaticParams() {
  return listerArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = lireArticle(slug);
  if (!article) return { title: 'Article introuvable — Domorat' };
  const { frontmatter } = article;
  return {
    title: `${frontmatter.titre} — Blog Domorat`,
    description: frontmatter.description,
    alternates: { canonical: `${urlBase()}/blog/${frontmatter.slug}` },
    openGraph: {
      title: frontmatter.titre,
      description: frontmatter.description,
      type: 'article',
      url: `${urlBase()}/blog/${frontmatter.slug}`,
      publishedTime: frontmatter.date,
      images: frontmatter.image ? [{ url: frontmatter.image }] : undefined,
    },
  };
}

// Style des éléments MDX avec les classes Tailwind du site (sans plugin typography)
const composants = {
  h2: (props: React.ComponentProps<'h2'>) => <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-3" {...props} />,
  h3: (props: React.ComponentProps<'h3'>) => <h3 className="text-lg font-semibold text-slate-900 mt-6 mb-2" {...props} />,
  p: (props: React.ComponentProps<'p'>) => <p className="text-slate-600 leading-relaxed my-3" {...props} />,
  ul: (props: React.ComponentProps<'ul'>) => <ul className="list-disc list-inside text-slate-600 my-3 space-y-1" {...props} />,
  ol: (props: React.ComponentProps<'ol'>) => <ol className="list-decimal list-inside text-slate-600 my-3 space-y-1" {...props} />,
  li: (props: React.ComponentProps<'li'>) => <li className="ml-2" {...props} />,
  a: (props: React.ComponentProps<'a'>) => <a className="text-brand-600 hover:underline" {...props} />,
  strong: (props: React.ComponentProps<'strong'>) => <strong className="text-slate-900" {...props} />,
  blockquote: (props: React.ComponentProps<'blockquote'>) => (
    <blockquote className="border-l-4 border-brand-500 bg-brand-50 px-4 py-2 my-4 text-slate-700" {...props} />
  ),
  table: (props: React.ComponentProps<'table'>) => (
    <div className="overflow-x-auto my-4">
      <table className="w-full text-sm border rounded-xl overflow-hidden" {...props} />
    </div>
  ),
  th: (props: React.ComponentProps<'th'>) => <th className="bg-slate-100 text-left px-3 py-2 font-semibold" {...props} />,
  td: (props: React.ComponentProps<'td'>) => <td className="border-t px-3 py-2" {...props} />,
};

export default async function PageArticle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = lireArticle(slug);
  if (!article) notFound();
  const { frontmatter, contenu } = article;

  const { content } = await compileMDX({ source: contenu, options: {}, components: composants });

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {/* Données structurées : article + fil d'Ariane dans les résultats Google */}
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: frontmatter.titre,
          description: frontmatter.description,
          datePublished: frontmatter.date,
          author: { '@type': 'Organization', name: frontmatter.auteur },
          publisher: { '@type': 'Organization', name: 'Domorat', logo: { '@type': 'ImageObject', url: `${urlBase()}/brand/logo-domorat-compact.svg` } },
          mainEntityOfPage: `${urlBase()}/blog/${frontmatter.slug}`,
          ...(frontmatter.image ? { image: frontmatter.image } : {}),
        }}
      />
      <JsonLd
        data={jsonLdFilAriane([
          { nom: 'Accueil', url: urlBase() },
          { nom: 'Blog', url: `${urlBase()}/blog` },
          { nom: frontmatter.titre },
        ])}
      />

      <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm text-brand-600 hover:underline mb-4">
        <ArrowLeft className="w-4 h-4" /> Tous les articles
      </Link>

      <h1 className="text-3xl font-bold text-slate-900">{frontmatter.titre}</h1>
      <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-slate-400">
        <span className="flex items-center gap-1">
          <CalendarDays className="w-3.5 h-3.5" />
          {new Date(frontmatter.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
        </span>
        <span>· {frontmatter.auteur}</span>
        {frontmatter.tags.map((t) => (
          <span key={t} className="flex items-center gap-1 bg-brand-50 text-brand-700 rounded-full px-2.5 py-0.5 font-medium">
            <Tag className="w-3 h-3" /> {t}
          </span>
        ))}
      </div>

      {frontmatter.image && (
        <div className="relative aspect-[21/9] rounded-2xl overflow-hidden border mt-6 bg-slate-100">
          <Image src={frontmatter.image} alt={frontmatter.titre} fill className="object-cover" priority />
        </div>
      )}

      <article className="mt-6">{content}</article>
    </div>
  );
}
