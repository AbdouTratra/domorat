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
| `i1-brother-hl-2240.jpg` | Imprimante laser monochrome Brother HL-2240 | TaurusEmerald | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Brother_HL-2240_Printer.jpg) |
| `i2-imprimante-laser-mono.jpg` | Imprimante laser monochrome Develop Ineo 350 | Alan | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Develop_Ineo_350.jpg) |
| `i4-imprimante-laser-mfp.jpg` | Multifonction laser Develop ineo+ 650 | Develop GmbH | CC BY-SA 3.0 de | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ineo%2B_650.jpg) |
| `i5-imprimante-reservoirs-encre.jpg` | Imprimante à réservoirs d’encre (système continu) | XTSY | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Impresoraconsistemacontinuo.JPG) |
| `i6-canon-pixma-mg3080.jpg` | Multifonction jet d’encre Canon PIXMA MG3080 | Dinkun Chen | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Canon_PIXMA_MG3080_Multifunction_ink-jet_Printer.jpg) |
| `i7-imprimante-laser-reseau.jpg` | Multifonction laser monochrome Samsung N610 | lee | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:160711_N610_%EC%9A%B0%EC%B8%A1%EB%A9%B4.jpg) |
| `i8-canon-pixma-ts9580.jpg` | Multifonction jet d’encre Canon PIXMA TS 9580 | Dinkun Chen | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Canon_PIXMA_TS_9580_Multifunction_ink-jet_Printer.jpg) |
| `i9-imprimante-laser-bureau.jpg` | Imprimante laser de bureau | Robbie Sproule from Montreal, Canada | CC BY 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Laser_printer_10_(8656022533).jpg) |
| `i10-imprimante-laser-couleur.jpg` | Multifonction laser couleur Samsung D450 | lee | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:D450_4%EB%8B%A8_%EC%A0%95%EB%A9%B4.jpg) |
