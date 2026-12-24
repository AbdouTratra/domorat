# Domorat

Site e-commerce statique en HTML, CSS et JavaScript, sans base de données ni Auth0.

## Fonctionnement

- Catalogue, fiches produits et panier dans le navigateur
- Demandes et commandes envoyées par e-mail à **support@domorat.com**
- Facture envoyée par e-mail après la demande de commande
- Règlement par **virement bancaire après émission de votre facture**

## Déploiement HTTPS avec GitHub Pages

Le site est disponible dans le dossier `docs/`. Après la fusion de la PR :

1. Ouvrez **Settings → Pages** du dépôt GitHub.
2. Dans **Source**, choisissez **GitHub Actions**.
3. Sélectionnez le workflow **Deploy static content to Pages** (`.github/workflows/static.yml`).
4. Après la fusion sur `main`, le workflow déploie automatiquement le site.

GitHub Pages fournit automatiquement le HTTPS à l’adresse `https://abdoutratra.github.io/domorat/`.

## Formulaires

L’URL du formulaire est configurée dans `docs/assets/config.js`. Les notifications doivent être envoyées à **support@domorat.com**.

## Test local

```bash
python3 -m http.server 8080 --directory docs
```

Puis ouvrez `http://localhost:8080`.

Voir aussi [docs/README.md](docs/README.md).
