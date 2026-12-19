// Blog Domorat — lecture des articles MDX de content/blog/
// Un article = un fichier .mdx avec frontmatter :
//   title, description, date (YYYY-MM-DD), tags, auteur, image (optionnelle)
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const DOSSIER_ARTICLES = path.join(process.cwd(), 'content', 'blog');

export type ArticleResume = {
  slug: string;
  titre: string;
  description: string;
  date: string;
  tags: string[];
  auteur: string;
  image: string | null;
};

/** Liste tous les articles, du plus récent au plus ancien. */
export function listerArticles(): ArticleResume[] {
  let fichiers: string[] = [];
  try {
    fichiers = fs.readdirSync(DOSSIER_ARTICLES).filter((f) => f.endsWith('.mdx'));
  } catch {
    return []; // dossier absent (déploiement sans contenu) : blog vide
  }

  const articles = fichiers
    .map((fichier) => {
      const slug = fichier.replace(/\.mdx$/, '');
      const { data } = matter(fs.readFileSync(path.join(DOSSIER_ARTICLES, fichier), 'utf8'));
      return {
        slug,
        titre: String(data.title ?? slug),
        description: String(data.description ?? ''),
        date: String(data.date ?? ''),
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        auteur: String(data.author ?? 'Domorat'),
        image: data.image ? String(data.image) : null,
      };
    })
    .filter((a) => a.titre && a.date);

  return articles.sort((a, b) => b.date.localeCompare(a.date));
}

/** Lit le contenu MDX d'un article (sans le frontmatter). */
export function lireArticle(slug: string): { frontmatter: ArticleResume; contenu: string } | null {
  if (!/^[\w-]+$/.test(slug)) return null; // protection path traversal
  const chemin = path.join(DOSSIER_ARTICLES, `${slug}.mdx`);
  try {
    const { data, content } = matter(fs.readFileSync(chemin, 'utf8'));
    return {
      frontmatter: {
        slug,
        titre: String(data.title ?? slug),
        description: String(data.description ?? ''),
        date: String(data.date ?? ''),
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        auteur: String(data.author ?? 'Domorat'),
        image: data.image ? String(data.image) : null,
      },
      contenu: content,
    };
  } catch {
    return null;
  }
}
