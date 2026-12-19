// Injecte un bloc JSON-LD (données structurées schema.org) dans la page.
// À utiliser côté serveur uniquement : Google lit le HTML rendu.
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
