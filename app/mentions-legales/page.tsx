// Page mentions légales (obligatoire en France — LCEN)
export const metadata = {
  title: 'Mentions légales — Domorat',
  description: 'Mentions légales du site Domorat : éditeur, hébergeur, contact, propriété intellectuelle.',
};

function Section({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border p-6">
      <h2 className="font-bold text-slate-900 text-base mb-2">{titre}</h2>
      <div className="text-sm text-slate-600 space-y-2">{children}</div>
    </div>
  );
}

export default function PageMentionsLegales() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Mentions légales</h1>
      <p className="text-slate-500 mb-8">Conformément à l'article 6 de la loi n° 2004-575 du 21 juin 2004 (LCEN).</p>

      <div className="space-y-4">
        <Section titre="Éditeur du site">
          <p>
            <strong>DOMORAT SAS</strong> — société par actions simplifiée au capital de [à compléter] euros.
          </p>
          <p>
            Siège social : [adresse à compléter], France · RCS [ville] : [numéro à compléter] ·
            SIRET : [à compléter] · N° TVA intracommunautaire : [à compléter].
          </p>
          <p>
            Directeur de la publication : [représentant légal à compléter] ·
            Contact : <a href="/contact" className="text-brand-600 hover:underline">formulaire de contact</a> ou
            contact@domorat.com · Téléphone : [à compléter].
          </p>
        </Section>

        <Section titre="Hébergeur">
          <p>
            [Nom de l'hébergeur à compléter — ex. Vercel Inc. / Render] — [adresse à compléter] ·
            [téléphone de l'hébergeur à compléter].
          </p>
        </Section>

        <Section titre="Propriété intellectuelle">
          <p>
            L'ensemble des contenus du site (textes, visuels, logo, structure) est protégé par le droit d'auteur.
            Toute reproduction sans autorisation préalable est interdite. Les noms de produits et de marques cités
            appartiennent à leurs propriétaires respectifs.
          </p>
        </Section>

        <Section titre="Données personnelles">
          <p>
            Les données collectées sont traitées conformément à notre{' '}
            <a href="/confidentialite" className="text-brand-600 hover:underline">politique de confidentialité</a>.
            Vous disposez d'un droit d'accès, de rectification et de suppression de vos données en nous contactant.
          </p>
        </Section>

        <Section titre="Médiation de la consommation">
          <p>
            Conformément au Code de la consommation, en cas de litige non résolu à l'amiable, le consommateur peut
            recourir gratuitement à un médiateur de la consommation. Médiateur : [à compléter avant mise en ligne].
          </p>
        </Section>
      </div>
    </div>
  );
}
