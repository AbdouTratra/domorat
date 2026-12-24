# Domorat — site HTML statique

Site HTML/CSS/JavaScript sans base de données ni Auth0.

## Fonctionnement

- Catalogue avec recherche, filtres et fiches produits
- Panier persistant dans le navigateur
- Demandes et commandes envoyées par e-mail à **support@domorat.com**
- Facture envoyée par e-mail après la demande de commande
- Règlement par **virement bancaire après émission de votre facture**

## Formulaires

L’URL du formulaire est configurée dans `assets/config.js`. Les notifications doivent être envoyées à **support@domorat.com**.

## Hébergement HTTPS avec GitHub Pages

Le dossier `docs/` est prêt pour GitHub Pages. Après la fusion de la PR :

1. Ouvrez **Settings → Pages** du dépôt.
2. Dans **Source**, choisissez **GitHub Actions**.
3. Sélectionnez le workflow **Deploy static content to Pages** (`.github/workflows/static.yml`).
4. Après la fusion sur `main`, le workflow déploie automatiquement le site.

GitHub Pages fournit automatiquement le HTTPS. L’adresse sera `https://abdoutratra.github.io/domorat/`.

## Test local

```bash
python3 -m http.server 8080 --directory docs
```

Puis ouvrez `http://localhost:8080`.
