// Page livraisons : zones, délais, transporteurs et frais
export const metadata = {
  title: 'Livraison — zones, délais et transporteurs — Domorat',
  description: 'Zones de livraison, délais indicatifs et transporteurs partenaires de Domorat : France, Europe et DOM-TOM.',
};

const ZONES = [
  { zone: 'France métropolitaine', delai: '48 h à 72 h ouvrées', partenaires: 'Chronopost, Colissimo, DHL Express' },
  { zone: 'DOM-TOM — Réunion (974)', delai: '5 à 10 jours ouvrés', partenaires: 'Chronopost, Colissimo, annexe locale' },
  { zone: 'DOM-TOM — Martinique (972)', delai: '5 à 10 jours ouvrés', partenaires: 'Chronopost, DHL Express, annexe locale' },
  { zone: 'DOM-TOM — Guadeloupe (971)', delai: '5 à 10 jours ouvrés', partenaires: 'Chronopost, DHL Express, annexe locale' },
  { zone: 'Espagne (Schengen)', delai: '3 à 6 jours ouvrés', partenaires: 'GLS, UPS, DHL Express' },
  { zone: 'Europe (Schengen & UE)', delai: '3 à 8 jours ouvrés', partenaires: 'DHL Express, FedEx, UPS, GLS' },
];

export default function PageLivraison() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Livraison : zones, délais et transporteurs</h1>
      <p className="text-slate-500 mb-8">
        Les délais ci-dessous sont indicatifs, à compter de la validation de votre commande.
        Pour les paiements par virement, la préparation commence dès réception des fonds.
      </p>

      <div className="bg-white rounded-2xl border overflow-hidden mb-8">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-600 text-left">
            <tr>
              <th className="px-4 py-3 font-semibold">Zone</th>
              <th className="px-4 py-3 font-semibold">Délai indicatif</th>
              <th className="px-4 py-3 font-semibold">Transporteurs</th>
            </tr>
          </thead>
          <tbody>
            {ZONES.map((z) => (
              <tr key={z.zone} className="border-t">
                <td className="px-4 py-3 font-medium text-slate-800">{z.zone}</td>
                <td className="px-4 py-3 text-slate-600">{z.delai}</td>
                <td className="px-4 py-3 text-slate-600">{z.partenaires}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-2xl border p-6 text-sm text-slate-600 space-y-3">
        <h2 className="font-bold text-slate-900 text-base">Frais de livraison</h2>
        <p>
          Les frais de livraison exacts sont affichés avant la validation définitive de chaque commande.
          Ils sont <strong>inclus dans le calcul des seuils de réduction</strong> (−5 % dès 200 €, −20 % dès 999 €).
        </p>
        <h2 className="font-bold text-slate-900 text-base">Suivi de commande</h2>
        <p>
          Dès l&apos;expédition, un numéro de suivi vous est communiqué par e-mail et dans
          votre <a href="/compte/commandes" className="text-brand-600 underline">espace client</a>.
        </p>
        <h2 className="font-bold text-slate-900 text-base">Stockage en entrepôt</h2>
        <p>
          Vous pouvez demander la conservation de votre commande en entrepôt avant livraison
          (utile pour les achats en gros ou les livraisons échelonnées) : option disponible au moment du paiement.
        </p>
      </div>
    </div>
  );
}
