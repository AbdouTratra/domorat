// Page de validation de commande : récapitulatif du panier + choix du mode de paiement
import { prisma } from '@/lib/prisma';
import { utilisateurCourant } from '@/lib/auth';
import RecapCommande from '@/components/panier/RecapCommande';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function PageCommande() {
  const user = await utilisateurCourant();
  if (!user) redirect('/connexion?suivant=/commande');

  // Récupère les produits du panier pour re-vérifier stocks et prix côté serveur
  const produits = await prisma.product.findMany();

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Finaliser ma commande</h1>
      <RecapCommande
        catalogue={produits.map((p) => ({
          id: p.id, nom: p.nom, prix: parseFloat(String(p.prix)), stock: p.stock,
        }))}
        connecte={true}
        eligibleFacture={user.isTrustedForInvoice}
        adresse={[user.adresse, user.ville, user.codePostal, user.pays].filter(Boolean).join(', ') || null}
      />
    </div>
  );
}
