// Constantes et utilitaires partagés
import { Categorie } from '@prisma/client';

/** Libellés et icônes des catégories (affichage) */
export const CATEGORIES: { valeur: Categorie; label: string; icone: string }[] = [
  { valeur: 'ELECTRONIQUE', label: 'Électronique', icone: 'Tv' },
  { valeur: 'BRICOLAGE', label: 'Bricolage & Outillage', icone: 'Wrench' },
  { valeur: 'DECO_INTERIEURE', label: 'Déco intérieure', icone: 'Sofa' },
  { valeur: 'LITERIE', label: 'Literie', icone: 'BedDouble' },
  { valeur: 'CUISINE', label: 'Cuisine', icone: 'ChefHat' },
  { valeur: 'GROS_ELECTROMENAGER', label: 'Gros électroménager', icone: 'Refrigerator' },
  { valeur: 'CLIMATISATION', label: 'Climatisation', icone: 'Wind' },
];

export const STATUTS_RETOUR = {
  DEMANDE: 'Demandé',
  EN_TRANSIT: 'En transit',
  RECUE: 'Reçue',
  REMBOURSE: 'Remboursé',
  REFUSEE: 'Refusée',
} as const;

export const STATUTS_COMMANDE = {
  EN_ATTENTE_PAIEMENT: 'En attente de paiement',
  PAYEE: 'Payée',
  FACTURE_EMISE: 'Facture émise',
  EN_PREPARATION: 'En préparation',
  EN_STOCKAGE: 'En stockage',
  EXPEDIEE: 'Expédiée',
  LIVREE: 'Livrée',
  ANNULEE: 'Annulée',
} as const;

/** Formate un prix en euros */
export function formatPrix(prix: number | string): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(
    typeof prix === 'string' ? parseFloat(prix) : prix
  );
}

/** Date de facture : +30 jours (paiement après facture) */
export function dateEcheanceFacture(jours = 30): Date {
  return new Date(Date.now() + jours * 24 * 60 * 60 * 1000);
}
