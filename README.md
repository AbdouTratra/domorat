# Domorat — Site e-commerce maison & bricolage

Base complète d'un site e-commerce moderne : **Next.js 14 (App Router) + Tailwind CSS + PostgreSQL (Prisma) + Stripe**.

## ✨ Fonctionnalités

- **Catalogue** : 7 catégories (électronique, bricolage, déco, literie, cuisine, gros électroménager, climatisation), fiches produits avec specs techniques, recherche et filtres (catégorie, marque, prix).
- **Paiement hybride** :
  - *Stripe* : paiement immédiat (carte, Apple Pay) via Stripe Checkout + webhook de confirmation.
  - *Paiement après facture* : réservé aux comptes `isTrustedForInvoice` (identité vérifiée / Pro / fidèle) — facture à 30 jours, avec **option "Stockage en entrepôt"** (produits réservés, livraison sur demande).
- **Avis clients** : notes 1–5 étoiles + commentaires (un avis par utilisateur et produit).
- **Retours** : demande de retour avec génération d'un bon de retour et suivi (Demandé → En transit → Reçue → Remboursé).
- **Espace client** : historique des commandes avec barre de suivi, factures en attente avec échéance et compte à rebours, retours, badge "paiement après facture activé".
- **UX** : panier latéral (slide-over) persistant, design responsive inspiré des leaders du marché.

## 📁 Structure du projet

```
domorat/
├── app/
│   ├── page.tsx                    # Accueil (Hero + catégories + produits)
│   ├── produits/
│   │   ├── page.tsx                # Catalogue avec filtres
│   │   └── [slug]/page.tsx         # Fiche produit + sélecteur de paiement
│   ├── commande/page.tsx           # Validation de commande (panier complet)
│   ├── compte/                     # Espace client
│   │   ├── page.tsx                # Tableau de bord
│   │   ├── commandes/page.tsx      # Historique + suivi des colis
│   │   ├── factures/page.tsx       # Factures en attente (30 j)
│   │   └── retours/page.tsx        # Retours + bons de retour
│   ├── connexion/page.tsx          # Connexion / inscription
│   └── api/
│       ├── auth/                   # inscription, connexion, deconnexion
│       ├── produits/route.ts       # GET catalogue (recherche + filtres)
│       ├── commandes/route.ts      # POST commande (Stripe OU facture+stockage)
│       ├── avis/route.ts           # POST avis
│       ├── retours/route.ts        # GET/POST retours
│       └── webhooks/stripe/route.ts
├── components/
│   ├── layout/                     # Header, Footer
│   ├── panier/                     # CartDrawer (slide-over), RecapCommande
│   ├── produits/                   # ProductCard, Filtres, PaymentSelector,
│   │                               # AjouterAuPanier, SectionAvis
│   └── ui/                         # FormulaireAuth, FormulaireRetour
├── lib/
│   ├── prisma.ts                   # client Prisma (singleton)
│   ├── stripe.ts                   # client Stripe
│   ├── auth.ts                     # sessions JWT (cookies httpOnly)
│   ├── panier.ts                   # store Zustand persisté (panier)
│   └── constants.ts                # catégories, statuts, formatage
├── prisma/
│   ├── schema.prisma               # User, Product, Order, OrderItem, Review, ReturnRequest
│   └── seed.ts                     # données de démonstration
└── .env.example
```

## 🚀 Installation

### Prérequis
- Node.js 18+
- PostgreSQL en local (ou une URL de base distante : Neon, Supabase, Railway…)

### Étapes

```bash
# 1. Installer les dépendances
npm install

# 2. Configurer les variables d'environnement
cp .env.example .env
#    → renseignez DATABASE_URL (PostgreSQL), STRIPE_SECRET_KEY, AUTH_SECRET
#    → AUTH_SECRET : openssl rand -base64 32

# 3. Créer les tables et insérer les données de démo
npm run db:push
npm run db:seed

# 4a. Webhook Stripe (important pour le mode facture/checkout)
#    En local, dans un second terminal :
stripe listen --forward-to localhost:3000/api/webhooks/stripe
#    → copiez le secret affiché (whsec_...) dans STRIPE_WEBHOOK_SECRET du .env

# 5. Lancer le serveur
npm run dev
#    → http://localhost:3000
```

### Comptes de démonstration
| Compte | Mot de passe | Particularité |
|---|---|---|
| `client@demo.fr` | `demo1234` | Paiement après facture activé |
| `admin@demo.fr` | `demo1234` | Rôle ADMIN |

## 💳 Tester le paiement

- **Stripe** : clés de test (`sk_test_...`), carte de test `4242 4242 4242 4242` (date/CVC quelconques).
- **Facture + stockage** : connectez-vous avec `client@demo.fr`, ajoutez un produit, choisissez « Paiement après facture » puis cochez « Stockage en entrepôt » → la commande passe en `EN_STOCKAGE` avec échéance à 30 jours, visible dans *Mes factures*.

## 🔭 Prochaines étapes suggérées
- Vérification d'identité (KYC) pour activer `isTrustedForInvoice` automatiquement.
- Back-office admin : gestion produits/stock, validation des retours, relances de factures.
- Photos produits via upload (S3 / Cloudinary), avis vérifiés après achat.
- Déploiement : Vercel (app) + Neon/Supabase (PostgreSQL).
