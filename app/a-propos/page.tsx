// Page à propos : présentation de Domorat
import Link from 'next/link';
import { Truck, Warehouse, ShieldCheck, Award } from 'lucide-react';

export const metadata = {
  title: 'À propos — Domorat',
  description: 'Domorat : la boutique en ligne pour la maison et le bricolage, livrée en Europe et dans les DOM-TOM.',
};

export default function PageAPropos() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">À propos de Domorat</h1>
      <p className="text-slate-500 mb-8">
        Domorat est une boutique en ligne généraliste dédiée à la maison : électronique, outillage,
        déco intérieure, literie, cuisine, gros électroménager, climatisation, mobilité urbaine et périphériques.
      </p>

      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        {[
          [Truck, 'Livraison Europe & DOM-TOM', 'France, Europe (Schengen & UE) et DOM-TOM, avec suivi de colis.'],
          [Warehouse, 'Stockage en entrepôt', 'Faites conserver vos commandes avant livraison, à votre rythme.'],
          [ShieldCheck, 'Paiements sécurisés', 'Stripe (3D Secure), PayPal, ou virement après facture.'],
          [Award, 'Fidélité récompensée', '1 badge par commande = −5 % sur un futur achat.'],
        ].map(([Icone, titre, texte]) => {
          const Icon = Icone as typeof Truck;
          return (
            <div key={titre as string} className="bg-white rounded-2xl border p-5">
              <Icon className="w-6 h-6 text-brand-600 mb-2" />
              <p className="font-bold text-slate-900 text-sm">{titre as string}</p>
              <p className="text-xs text-slate-500 mt-1">{texte as string}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border p-6 text-sm text-slate-600 space-y-3">
        <h2 className="font-bold text-slate-900 text-base">Nos engagements</h2>
        <p>
          Des prix affichés clairs et sans surprise, des réductions automatiques calculées dans le panier,
          une facture pour chaque commande, et un service client joignable par
          <Link href="/contact" className="text-brand-600 underline"> e-mail ou téléphone</Link>.
        </p>
        <p>
          Consultez nos <Link href="/cgv" className="text-brand-600 underline">conditions générales de vente</Link>,
          notre <Link href="/confidentialite" className="text-brand-600 underline">politique de confidentialité</Link> et
          notre <Link href="/retours" className="text-brand-600 underline">politique de retours</Link>.
        </p>
      </div>
    </div>
  );
}
