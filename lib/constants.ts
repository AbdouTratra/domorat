// Constantes et utilitaires partagés (client + serveur)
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
  { valeur: 'MOBILITE_URBANE', label: 'Mobilité urbaine', icone: 'Bike' },
  { valeur: 'PERIPHERIQUES', label: 'Périphériques & impression', icone: 'Printer' },
  { valeur: 'MOBILIER', label: 'Mobilier', icone: 'Sofa' },
  { valeur: 'JARDIN', label: 'Jardin', icone: 'Trees' },
  { valeur: 'PISCINE', label: 'Piscine & bien-être', icone: 'Waves' },
  { valeur: 'ANIMALERIE', label: 'Animalerie', icone: 'PawPrint' },
];

export const PROMOTIONS_VARIABLES: { categorie: Categorie; titre: string; detail: string; precision: string }[] = [
  { categorie: 'GROS_ELECTROMENAGER', titre: 'Lave-linge / sèche-linge (gamme Darty)', detail: 'Jusqu’à -40 %', precision: 'Remise variable selon les modèles.' },
  { categorie: 'GROS_ELECTROMENAGER', titre: 'Cuisinières / fours encastrables AEG, Bosch', detail: 'Jusqu’à -200 € remboursés', precision: 'Offre fournisseur, selon les modèles éligibles.' },
  { categorie: 'CUISINE', titre: 'Robot de cuisine / mixeur', detail: '-10 % à -40 %', precision: 'Remise variable selon les modèles.' },
  { categorie: 'GROS_ELECTROMENAGER', titre: 'Gamme globale gros électroménager Darty', detail: '-10 % à -40 %', precision: 'Dès le 6 janvier, selon les modèles.' },
  { categorie: 'CUISINE', titre: 'Accessoires Kenwood (hachoirs, fouets)', detail: 'Jusqu’à -30 %', precision: 'Remise variable selon les accessoires.' },
  { categorie: 'CUISINE', titre: 'Bons plans Mathon', detail: 'Jusqu’à -50 %', precision: 'Avec le code promo ANNIV.' },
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
  EN_PREPARATION: 'En préparation',
  EN_STOCKAGE: 'En stockage',
  EXPEDIEE: 'Expédiée',
  LIVREE: 'Livrée',
  ANNULEE: 'Annulée',
} as const;

/** Libellés des modes de paiement */
export const LIBELLES_PAIEMENT = {
  STRIPE: 'Stripe (carte bancaire, Apple Pay, Google Pay)',
  PAYPAL: 'PayPal',
  BANK_TRANSFER: 'Virement bancaire après facture',
} as const;

/* ---------- RÉDUCTIONS VOLUME AUTOMATIQUES ----------
   Paliers basés sur le nombre d'articles DIFFÉRENTS du panier :
   3 produits différents → −5 %, 5 → −10 %, 10 → −15 %, 20 → −20 %. */
export const REMISES_PALIERS = [
  { min: 20, pct: 20 },
  { min: 10, pct: 15 },
  { min: 5, pct: 10 },
  { min: 3, pct: 5 },
] as const;

/** Pourcentage de réduction pour un nombre d'articles différents donné */
export function remisePourArticlesDistincts(nbArticlesDistincts: number): number {
  for (const palier of REMISES_PALIERS) {
    if (nbArticlesDistincts >= palier.min) return palier.pct;
  }
  return 0;
}

/** Prochain palier atteignable : { pct, manquants } ou null si le maximum est atteint */
export function palierSuivant(nbArticlesDistincts: number): { pct: number; manquants: number } | null {
  const prochains = [...REMISES_PALIERS].reverse().filter((p) => nbArticlesDistincts < p.min);
  if (prochains.length === 0) return null;
  const prochain = prochains[0];
  return { pct: prochain.pct, manquants: prochain.min - nbArticlesDistincts };
}

/* ---------- RÉDUCTION PAR MONTANT DU PANIER ----------
   Paliers appliqués au total (frais de livraison inclus), le meilleur s'applique :
   −5 % dès 200 €, −20 % dès 999 €. Cumulables avec les réductions volume. */
export const PALIERS_PRIX = [
  { seuil: 999, pct: 20 },
  { seuil: 200, pct: 5 },
] as const;

/** Meilleur pourcentage de réduction par montant pour un total (livraison incluse) donné */
export function remisePalierPrixPct(totalApresRemises: number): number {
  for (const palier of PALIERS_PRIX) {
    if (totalApresRemises >= palier.seuil) return palier.pct;
  }
  return 0;
}

/** Palier de prix suivant atteignable : { pct, manquants } ou null si le maximum est atteint */
export function palierPrixSuivant(totalApresRemises: number): { pct: number; manquants: number } | null {
  const prochains = [...PALIERS_PRIX].reverse().filter((p) => totalApresRemises < p.seuil);
  if (prochains.length === 0) return null;
  const prochain = prochains[0];
  return { pct: prochain.pct, manquants: prochain.seuil - totalApresRemises };
}

/* ---------- FIDÉLITÉ ----------
   1 badge gagné par commande passée ; 1 badge consommé = −5 % sur la commande. */
export const REMISE_FIDELITE_PCT = 5;

/* ---------- STOCKAGE EN ENTREPÔT ---------- */

/** Prix du stockage : 12 € par m³ et par mois */
export const PRIX_STOCKAGE_EUR_M3_MOIS = 12;

/** Durées de stockage proposées (en mois) */
export const DUREES_STOCKAGE = [1, 3, 6, 12] as const;

/** Volume estimé d'un article (en m³) — valeur moyenne pour le calcul des frais */
export const VOLUME_MOYEN_M3_PAR_ARTICLE = 0.1;

/**
 * Frais de stockage estimés :
 * volume total (m³) × prix du m³/mois × durée (mois), arrondi à l'euro.
 */
export function fraisStockage(nbArticles: number, mois: number): number {
  const volume = Math.max(nbArticles, 1) * VOLUME_MOYEN_M3_PAR_ARTICLE;
  return Math.round(volume * PRIX_STOCKAGE_EUR_M3_MOIS * mois);
}

/* ---------- COORDONNÉES BANCAIRES (factures / virements) ----------
   Configurables via les variables d'environnement BANQUE_* . */
export function coordonneesBancaires() {
  return {
    titulaire: process.env.BANQUE_TITULAIRE ?? 'DOMORAT SAS',
    banque: process.env.BANQUE_NOM ?? 'BNP Paribas — Paris',
    iban: process.env.BANQUE_IBAN ?? 'FR76 3000 6000 0112 3456 7890 189',
    bic: process.env.BANQUE_BIC ?? 'BNPAFRPPXXX',
  };
}

export function calculRemise(
  prix: number | string | { toString(): string },
  prixNormal?: number | string | { toString(): string } | null,
): number {
  const valeur = parseFloat(String(prix));
  const normal = prixNormal ? parseFloat(String(prixNormal)) : 0;
  if (!Number.isFinite(valeur) || !Number.isFinite(normal) || normal <= valeur) return 0;
  return Math.round((1 - valeur / normal) * 100);
}

/** Formate un prix en euros (accepte number, string et Prisma.Decimal) */
export function formatPrix(prix: number | string | { toString(): string }): string {
  const valeur = typeof prix === 'number' ? prix : parseFloat(String(prix));
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(valeur);
}
