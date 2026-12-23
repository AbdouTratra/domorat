# Domorat — Site e-commerce maison & bricolage

Base complète d'un site e-commerce moderne : **Next.js 14 (App Router) + Tailwind CSS + PostgreSQL (Prisma) + Stripe + PayPal**.

## ✨ Fonctionnalités

- **Catalogue** : 7 catégories (électronique, bricolage, déco, literie, cuisine, gros électroménager, climatisation), fiches produits avec specs techniques, recherche et filtres (catégorie, marque, prix).
- **Demandes test** : formulaire public sur `/contact` et consultation administrateur sur `/admin/relances` (rôle `ADMIN`).
- **3 modes de paiement uniquement** :
  1. *Stripe* — paiement immédiat par carte (Visa, Mastercard, Apple Pay, Google Pay) via Stripe Checkout + webhook de confirmation. La réduction volume est appliquée via un coupon Stripe.
  2. *PayPal* — paiement immédiat via compte PayPal (API REST v2, capture automatique au retour).
  3. *Virement bancaire après facture* — facture envoyée au client avec **IBAN/BIC + référence de commande** (modèle `Invoice`). **Aucun délai imposé** : la commande reste `EN_ATTENTE_PAIEMENT` jusqu'à réception et validation des fonds, puis est préparée et expédiée.
- **Réductions volume automatiques** (calculées sur les articles **différents**, panier ET serveur) :
  - 3 articles différents → **−5 %** · 5 → **−10 %** · 10 → **−15 %** · 20 → **−20 %**
  - Affichage en temps réel dans le panier avec message de progression : *« Plus que X articles différents pour obtenir −10 % ! »*
- **Stockage en entrepôt** (tous modes de paiement) : produits réservés avant livraison, frais clairement affichés (**12 €/mois par m³**, durée au choix : 1/3/6/12 mois), statut `EN_STOCKAGE`.
- **Avis clients** : notes 1–5 étoiles + commentaires (un avis par utilisateur et produit).
- **Retours** : demande de retour avec bon de retour et suivi (Demandé → En transit → Reçue → Remboursé).
- **Espace client** : historique des commandes avec barre de suivi, factures en attente avec coordonnées bancaires et impression PDF, retours en cours.
- **UX** : panier latéral (slide-over) persistant, design responsive inspiré des leaders du marché.

## 📁 Structure du projet

```
domorat/
├── app/
│   ├── page.tsx                    # Accueil (Hero + catégories + produits populaires)
│   ├── produits/
│   │   ├── page.tsx                # Catalogue avec filtres
│   │   └── [slug]/page.tsx         # Fiche produit + sélecteur de paiement
│   ├── commande/page.tsx           # Validation de commande (panier complet)
│   ├── compte/                     # Espace client
│   │   ├── page.tsx                # Tableau de bord
│   │   ├── commandes/page.tsx      # Historique + suivi des colis
│   │   ├── factures/page.tsx       # Factures de virement (IBAN/BIC, impression)
│   │   └── retours/page.tsx        # Retours + bons de retour
│   ├── connexion/page.tsx          # Connexion / inscription
│   └── api/
│       ├── auth/                   # inscription, connexion, deconnexion
│       ├── produits/route.ts       # GET catalogue (recherche + filtres)
│       ├── commandes/route.ts      # POST commande (Stripe / PayPal / virement + stockage)
│       ├── paiement/paypal/capture # Capture PayPal au retour d'approbation
│       ├── avis/route.ts           # POST avis
│       ├── retours/route.ts        # GET/POST retours
│       └── webhooks/stripe/route.ts
├── components/
│   ├── layout/                     # Header, Footer
│   ├── panier/                     # CartDrawer (slide-over + remises), RecapCommande
│   ├── produits/                   # ProductCard, Filtres, PaymentSelector,
│   │                               # AjouterAuPanier, SectionAvis
│   └── ui/                         # FormulaireAuth, FormulaireRetour, BoutonImprimer
├── lib/
│   ├── prisma.ts                   # client Prisma (singleton)
│   ├── stripe.ts                   # client Stripe
│   ├── paypal.ts                   # client PayPal REST v2 (OAuth2, création + capture)
│   ├── auth.ts                     # sessions JWT (cookies httpOnly)
│   ├── panier.ts                   # store Zustand persisté + calculs de remise
│   └── constants.ts                # catégories, statuts, paliers de remise, frais stockage
├── prisma/
│   ├── schema.prisma               # User, Product, Order, OrderItem, Invoice, Review, ReturnRequest, Demande
│   └── seed.ts                     # données de démonstration
└── .env.example
```

## 🚀 Installation

### Prérequis
- Node.js 18+
- PostgreSQL en local (ou une URL de base distante : Neon, Supabase, Railway…)
- Comptes développeur [Stripe](https://dashboard.stripe.com/apikeys) et [PayPal](https://developer.paypal.com/dashboard/applications) (mode test)

### Étapes

```bash
# 1. Installer les dépendances
npm install

# 2. Configurer les variables d'environnement
cp .env.example .env
#    → DATABASE_URL (PostgreSQL)
#    → STRIPE_SECRET_KEY (sk_test_...)
#    → PAYPAL_CLIENT_ID + PAYPAL_CLIENT_SECRET (sandbox)
#    → BANQUE_IBAN / BANQUE_BIC (affichés sur les factures)
#    → AUTH_SECRET : openssl rand -base64 32

# 3. Créer les tables et insérer les données de démo
npm run db:push
npm run db:seed

# 4. Webhook Stripe (confirmation des paiements)
#    En local, dans un second terminal :
stripe listen --forward-to localhost:3000/api/webhooks/stripe
#    → copiez le secret affiché (whsec_...) dans STRIPE_WEBHOOK_SECRET du .env

# 5. Lancer le serveur
npm run dev
#    → http://localhost:3000
```

### Configuration Gmail et Auth0

#### Gmail pour les formulaires et e-mails

1. Activez la validation en deux étapes sur le compte Gmail.
2. Créez un **mot de passe d’application** dans les paramètres de sécurité de Google.
3. Renseignez dans `.env.local` :

```bash
GMAIL_USER="votre-address@gmail.com"
GMAIL_APP_PASSWORD="votre-mot-de-passe-application"
GMAIL_NOTIFICATION_TO="votre-address@gmail.com"
MAIL_FROM="Domorat <votre-address@gmail.com>"
```

Le formulaire de contact envoie une notification à `GMAIL_NOTIFICATION_TO`. Les e-mails de commande utilisent `MAIL_FROM`, qui doit être une adresse Gmail autorisée. Sans `GMAIL_USER` et `GMAIL_APP_PASSWORD`, le site utilise Resend si `RESEND_API_KEY` est configuré.

#### Auth0 pour les comptes clients

1. Créez une application **Regular Web Application** dans Auth0.
2. Renseignez dans `.env.local` :

```bash
AUTH0_DOMAIN="votre-tenant.us.auth0.com"
AUTH0_CLIENT_ID="votre-client-id"
AUTH0_CLIENT_SECRET="votre-client-secret"
NEXT_PUBLIC_APP_URL="https://votre-domaine.exemple"
```

3. Ajoutez `https://votre-domaine.exemple/api/auth/auth0/callback` dans **Allowed Callback URLs** de l’application Auth0.
4. Vérifiez que les scopes `openid profile email` sont activés.

Lorsque Auth0 est configuré, la page `/connexion` propose la connexion et la création de compte via Auth0. Sans configuration Auth0, l’ancienne connexion par e-mail et mot de passe reste active.

#### Formspree pour les formulaires

1. Créez un formulaire sur [Formspree](https://formspree.io/) et configurez la réception des notifications sur votre adresse e-mail.
2. Copiez son URL, généralement `https://formspree.io/f/votre-formulaire`.
3. Pour le formulaire Next.js, renseignez dans `.env.local` :

```bash
NEXT_PUBLIC_FORMSPREE_ENDPOINT="https://formspree.io/f/votre-formulaire"
```

4. Pour le site statique, collez la même URL dans `static/assets/config.js` :

```js
window.DOMORAT_FORMSPREE_ENDPOINT = 'https://formspree.io/f/votre-formulaire';
```

Sans URL Formspree, le site statique utilise toujours la messagerie du visiteur et le formulaire Next.js utilise l’API interne.

### Comptes de démonstration
Les comptes de démonstration sont créés par `npm run db:seed`. Pour un environnement partagé, réinitialisez leurs mots de passe avec la procédure ci-dessous.

### Réinitialiser le mot de passe d’un administrateur

Exécutez ces commandes depuis la racine du projet, avec les dépendances installées. Les valeurs saisies ne sont pas affichées :

```bash
read -rsp "DATABASE_URL : " DATABASE_URL; echo; export DATABASE_URL
read -r -p "E-mail administrateur : " ADMIN_EMAIL; echo; export ADMIN_EMAIL
read -rsp "Nouveau mot de passe (12 caractères minimum) : " NEW_ADMIN_PASSWORD; echo; export NEW_ADMIN_PASSWORD
npm run admin:reset-password
unset DATABASE_URL ADMIN_EMAIL NEW_ADMIN_PASSWORD
```

Le script vérifie que le compte existe et possède le rôle `ADMIN`, puis met à jour uniquement son mot de passe.

## 💳 Tester les 3 paiements

- **Stripe** : clés de test (`sk_test_...`), carte de test `4242 4242 4242 4242` (date/CVC quelconques). Redirection vers Stripe Checkout, puis webhook qui passe la commande en `PAYEE`.
- **PayPal** : comptes de test sandbox (créés dans le dashboard développeur PayPal). Redirection vers PayPal, capture automatique au retour → `PAYEE`.
- **Virement après facture** : choisissez « Virement bancaire après facture » → la commande reste `EN_ATTENTE_PAIEMENT`, la facture avec IBAN/BIC et référence apparaît dans *Mes factures* (imprimable). Le virement se règle hors ligne, sans limite de délai.
- **Remises volume** : ajoutez 3 produits **différents** au panier → −5 % appliqué avec message « Plus que 2 articles différents pour obtenir −10 % ! ».
- **Stockage** : cochez « Stockage en entrepôt » au moment de commander → frais calculés (12 €/mois/m³) et statut `EN_STOCKAGE`.

## 🚢 Déploiement

- **Vercel** (recommandé) : importez le dépôt, ajoutez les variables d'environnement du `.env.example`, base PostgreSQL distante (Neon, Supabase, Railway).
- **Render** : type *Web Service*, commande de build `npm install && npm run build`, commande de lancement `npm start`, mêmes variables d'environnement.

## 🔭 Prochaines étapes suggérées
- Back-office admin : gestion produits/stock, validation des virements reçus, validation des retours.
- Envoi réel des factures par e-mail (Resend, Postmark) + PDF généré côté serveur.
- Photos produits via upload (S3 / Cloudinary), avis vérifiés après achat.
- Relances automatiques des factures de virement en attente.
