// Page FAQ : questions fréquentes
import Link from 'next/link';
import JsonLd from '@/components/seo/JsonLd';
import { jsonLdFaq } from '@/lib/seo';

export const metadata = {
  title: 'FAQ — Questions fréquentes — Domorat',
  description: 'Réponses aux questions fréquentes sur les commandes, paiements, livraisons, retours et réductions Domorat.',
};

const QUESTIONS = [
  {
    q: 'Quels sont les moyens de paiement acceptés ?',
    r: 'Trois options : Stripe (carte bancaire Visa/Mastercard, Apple Pay, Google Pay — 3D Secure), PayPal, ou virement bancaire après facture. Avec le virement, vous recevez une facture par e-mail ; nos coordonnées bancaires vous sont communiquées sur demande et vous payez quand vous le souhaitez : la commande est préparée dès réception des fonds.',
  },
  {
    q: 'Comment fonctionnent les réductions automatiques ?',
    r: 'Deux mécanismes cumulables : (1) réduction volume selon le nombre d\u2019articles différents — −5 % dès 3, −10 % dès 5, −15 % dès 10, −20 % dès 20 ; (2) réduction par montant, frais de livraison inclus — −5 % dès 200 €, −20 % dès 999 €.',
  },
  {
    q: 'Qu\u2019est-ce que le badge de fidélité ?',
    r: 'Chaque commande passée vous offre 1 badge de fidélité. 1 badge = −5 % supplémentaires automatiquement appliqués sur une commande future. Vos badges sont visibles dans votre espace client.',
  },
  {
    q: 'Quels sont les délais de livraison ?',
    r: 'France métropolitaine : 48 h à 72 h ouvrées. Europe : 3 à 8 jours ouvrés. DOM-TOM : 5 à 10 jours ouvrés. Détails par zone sur la page Livraison.',
  },
  {
    q: 'Puis-je retourner un produit ?',
    r: 'Oui : vous disposez de 14 jours après réception pour demander un retour depuis votre espace client. Le remboursement intervient sous 14 jours après réception et vérification du produit.',
  },
  {
    q: 'Comment suivre ma commande ?',
    r: 'Dès l\u2019expédition, un numéro de suivi vous est envoyé par e-mail et reste disponible dans votre espace client → commandes.',
  },
  {
    q: 'Puis-je faire stocker ma commande avant livraison ?',
    r: 'Oui, l\u2019option « stockage en entrepôt » est proposée au moment du paiement (facturée 12 €/mois par m³). Utile pour les achats en gros ou les livraisons échelonnées.',
  },
  {
    q: 'Comment contacter le service client ?',
    r: 'Par e-mail à contact@domorat.com (réponse sous 24 h ouvrées) ou par téléphone au +33 7 57 75 40 48, du lundi au vendredi de 9h à 17h.',
  },
];

export default function PageFaq() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {/* Données structurées : la FAQ se déplie directement dans les résultats Google */}
      <JsonLd data={jsonLdFaq(QUESTIONS)} />
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Questions fréquentes</h1>
      <p className="text-slate-500 mb-8">Vous ne trouvez pas votre réponse ? <Link href="/contact" className="text-brand-600 underline">Contactez-nous</Link>.</p>

      <div className="space-y-4">
        {QUESTIONS.map((item) => (
          <details key={item.q} className="group bg-white rounded-2xl border overflow-hidden">
            <summary className="cursor-pointer font-semibold text-slate-900 text-sm px-5 py-4 hover:bg-slate-50">
              {item.q}
            </summary>
            <p className="px-5 pb-4 text-sm text-slate-600">{item.r}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
