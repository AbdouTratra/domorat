// Page politique de confidentialité (RGPD)
export const metadata = {
  title: 'Politique de confidentialité — Domorat',
  description: 'Comment Domorat collecte, utilise et protège vos données personnelles (RGPD).',
};

export default function PageConfidentialite() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Politique de confidentialité</h1>
      <p className="text-slate-500 mb-8">Dernière mise à jour : décembre 2026.</p>

      <div className="space-y-4 text-sm text-slate-600">
        <div className="bg-white rounded-2xl border p-6">
          <h2 className="font-bold text-slate-900 text-base mb-2">1. Données collectées</h2>
          <p>
            Dans le cadre d&apos;une commande, nous collectons : nom, adresse e-mail, téléphone et adresse de
            livraison. Les données de paiement sont traitées exclusivement par Stripe ou PayPal — Domorat ne
            stocke jamais vos numéros de carte bancaire.
          </p>
        </div>

        <div className="bg-white rounded-2xl border p-6">
          <h2 className="font-bold text-slate-900 text-base mb-2">2. Utilisation des données</h2>
          <p>
            Vos données servent à : traiter et expédier vos commandes, émettre vos factures, gérer les retours
            et remboursements, assurer le suivi de votre compte et de vos badges de fidélité, et vous informer
            en cas de question sur votre commande.
          </p>
        </div>

        <div className="bg-white rounded-2xl border p-6">
          <h2 className="font-bold text-slate-900 text-base mb-2">3. Conservation</h2>
          <p>
            Les données de compte sont conservées tant que votre compte est actif. Les factures et documents
            comptables sont conservés 10 ans, conformément aux obligations légales.
          </p>
        </div>

        <div className="bg-white rounded-2xl border p-6">
          <h2 className="font-bold text-slate-900 text-base mb-2">4. Partage des données</h2>
          <p>
            Vos données ne sont partagées qu&apos;avec les prestataires strictement nécessaires : transporteurs
            (livraison), Stripe et PayPal (paiement), hébergeur du site. Elles ne sont jamais revendues.
          </p>
        </div>

        <div className="bg-white rounded-2xl border p-6">
          <h2 className="font-bold text-slate-900 text-base mb-2">5. Vos droits (RGPD)</h2>
          <p>
            Vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement, de portabilité et
            d&apos;opposition sur vos données. Pour l&apos;exercer, écrivez à
            <a href="mailto:contact@domorat.com" className="text-brand-600 underline"> contact@domorat.com</a>.
            Vous pouvez également introduire une réclamation auprès de la CNIL.
          </p>
        </div>

        <div className="bg-white rounded-2xl border p-6">
          <h2 className="font-bold text-slate-900 text-base mb-2">6. Cookies</h2>
          <p>
            Le site utilise uniquement les cookies techniques indispensables : session de connexion et panier
            d&apos;achat. Aucun cookie publicitaire ni de mesure d&apos;audience tiers n&apos;est déposé sans votre
            consentement.
          </p>
        </div>
      </div>
    </div>
  );
}
