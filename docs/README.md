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

## Crédits photos

Photos issues de Wikimedia Commons, sous licences libres avec attribution. Les produits sans photo exacte affichent leur description à la place de l'image.

| Fichier (assets/) | Appareil représenté | Auteur | Licence | Source |
|---|---|---|---|---|
| `b1-bosch-perceuse-visseuse-18v.jpg` | Perceuse-visseuse sans fil Bosch Battdrill 14,4 V | Luigi Zanasi | CC BY-SA 2.0 ca | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bosch_cordless_Battdrill_14.4V_blue_series.jpg) |
| `e2-acer-portable-15.jpg` | Ordinateur portable Acer Aspire A515-51 (15,6") | Woofstarcat | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Acer_Aspire_A515-51.jpg) |
| `i3-chariot-brother-sb7100.jpg` | Unité stabilisatrice à roulettes Brother SB-7100 | Image fabricant Brother via le site vendeur compsource.com | ⚠️ Licence non libre — à remplacer par une photo libre | [Source](https://www.compsource.com/buy/SB7100/Brother-71) |
