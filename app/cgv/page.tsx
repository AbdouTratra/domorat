// Page conditions générales de vente (CGV)
export const metadata = {
  title: 'Conditions générales de vente — Domorat',
  description: 'Conditions générales de vente de la boutique Domorat : commande, prix, paiement, livraison, rétractation, garanties.',
};

function Section({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border p-6">
      <h2 className="font-bold text-slate-900 text-base mb-2">{titre}</h2>
      <div className="text-sm text-slate-600 space-y-2">{children}</div>
    </div>
  );
}

export default function PageCgv() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Conditions générales de vente</h1>
      <p className="text-slate-500 mb-8">Dernière mise à jour : décembre 2026.</p>

      <div className="space-y-4">
        <Section titre="1. Vendeur">
          <p>
            DOMORAT SAS, société par actions simplifiée, dont le siège est situé à Paris, France.
            Contact : <a href="/contact" className="text-brand-600 underline">page contact</a>.
            N° TVA intracommunautaire et immatriculation : communiqués sur la facture de chaque commande.
          </p>
        </Section>

        <Section titre="2. Produits et prix">
          <p>
            Les produits sont décrits avec les caractéristiques fournies par nos fournisseurs. Les photographies
            sont les plus fidèles possibles mais ne constituent pas une garantie contractuelle de conformité
            du produit livré.
          </p>
          <p>
            Les prix sont indiqués en euros, toutes taxes comprises, hors frais de livraison affichés avant
            validation de la commande. Les réductions automatiques (volume, palier de montant, badge de fidélité)
            sont calculées dans le panier et rappelées sur la facture.
          </p>
        </Section>

        <Section titre="3. Commande">
          <p>
            Toute commande implique l&apos;acceptation des présentes CGV. Un e-mail de confirmation vous est envoyé
            après validation. Chaque commande fait l&apos;objet d&apos;une facture, disponible dans votre espace client.
          </p>
        </Section>

        <Section titre="4. Paiement">
          <p>
            Trois moyens de paiement : carte bancaire via Stripe (3D Secure), PayPal, ou virement bancaire
            après facture. Pour le virement, la commande est préparée et expédiée dès réception et validation
            des fonds — aucun délai de paiement supplémentaire n&apos;est imposé.
          </p>
          <p>
            Les coordonnées bancaires de réception figurent exclusivement sur la facture émise pour chaque
            commande par virement. Aucun paiement ne doit être effectué vers un compte communiqué par un
            autre canal.
          </p>
        </Section>

        <Section titre="5. Livraison">
          <p>
            Les zones, délais indicatifs et transporteurs sont détaillés sur la page
            <a href="/livraison" className="text-brand-600 underline"> Livraison</a>. Conformément à l&apos;article
            L216-1 du Code de la consommation, en l&apos;absence de livraison dans un délai de 30 jours après
            commande, vous pouvez résoudre le contrat et être remboursé.
          </p>
        </Section>

        <Section titre="6. Droit de rétractation et retours">
          <p>
            Vous disposez de 14 jours à compter de la réception pour vous rétracter, sans motif. La procédure
            de retour et de remboursement est décrite sur la page
            <a href="/retours" className="text-brand-600 underline"> Retours &amp; remboursements</a>.
          </p>
        </Section>

        <Section titre="7. Garanties">
          <p>
            Tous les produits bénéficient de la garantie légale de conformité (articles L217-3 et suivants) et
            de la garantie contre les vices cachés (articles 1641 et suivants du Code civil). Des garanties
            commerciales constructeur peuvent s&apos;ajouter, selon les produits.
          </p>
        </Section>

        <Section titre="8. Responsabilité et litiges">
          <p>
            La responsabilité de Domorat ne saurait être engagée pour un usage non conforme du produit. En cas
            de litige, une solution amiable sera recherchée en priorité ; à défaut, les tribunaux français sont
            compétents. Le consommateur peut également recourir gratuitement à un médiateur de la consommation.
          </p>
        </Section>
      </div>
    </div>
  );
}
