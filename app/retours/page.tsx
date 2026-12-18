// Page retours : politique de retour et remboursement (publique)
export const metadata = {
  title: 'Retours & remboursements — Domorat',
  description: 'Politique de retours et remboursements de Domorat : délai légal de rétractation de 14 jours, procédure et suivi.',
};

export default function PageRetours() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Retours &amp; remboursements</h1>
      <p className="text-slate-500 mb-8">Les conditions applicables à tout achat sur Domorat.</p>

      <div className="space-y-6 text-sm text-slate-600">
        <div className="bg-white rounded-2xl border p-6">
          <h2 className="font-bold text-slate-900 text-base mb-2">Droit de rétractation (14 jours)</h2>
          <p>
            Conformément aux articles L221-18 et suivants du Code de la consommation, vous disposez de
            <strong> 14 jours à compter de la réception</strong> de votre commande pour exercer votre droit de
            rétractation, sans avoir à justifier de motif.
          </p>
        </div>

        <div className="bg-white rounded-2xl border p-6">
          <h2 className="font-bold text-slate-900 text-base mb-2">Comment demander un retour ?</h2>
          <ol className="list-decimal list-inside space-y-2">
            <li>
              Rendez-vous dans votre <a href="/compte/retours" className="text-brand-600 underline">espace client → retours</a>.
            </li>
            <li>Indiquez le motif du retour : un <strong>bon de retour</strong> est généré automatiquement.</li>
            <li>Expédiez le produit dans son emballage d&apos;origine, accompagné du bon de retour.</li>
          </ol>
        </div>

        <div className="bg-white rounded-2xl border p-6">
          <h2 className="font-bold text-slate-900 text-base mb-2">Suivi du retour et remboursement</h2>
          <p className="mb-2">Votre retour passe par les statuts suivants :</p>
          <p className="font-mono text-xs bg-slate-50 rounded-lg px-3 py-2">
            Demandé → En transit → Reçu → Remboursé
          </p>
          <p className="mt-3">
            Le remboursement est effectué <strong>sous 14 jours après la réception et la vérification</strong> du
            produit retourné, via le moyen de paiement utilisé lors de la commande (ou par virement pour les
            paiements après facture).
          </p>
        </div>

        <div className="bg-white rounded-2xl border p-6">
          <h2 className="font-bold text-slate-900 text-base mb-2">Produits exclus</h2>
          <p>
            Pour des raisons d&apos;hygiène ou de personnalisation, certains produits ne peuvent pas être retournés
            (produits ouverts, contenus scellés descellés). Les produits défectueux ou endommagés à la livraison
            sont toujours repris : signalez-les via <a href="/contact" className="text-brand-600 underline">notre page contact</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
