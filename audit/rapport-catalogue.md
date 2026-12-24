# Audit du catalogue Domorat

Périmètre : site statique publié dans `docs/`, catalogue `docs/assets/products.js` et licences `licences.csv`.

Commande de reproduction : `node scripts/audit-catalogue.mjs`.

## Synthèse

| Contrôle | Résultat |
|---|---:|
| Produits analysés | 83 |
| Doublons d’identifiant / de nom normalisé | 0 / 0 |
| Groupes d’images partagées | 11 (32 produits) |
| Groupes de fichiers strictement identiques | 6 (13 fichiers) |
| Images locales manquantes | 0 |
| Alt produit vides, génériques ou trop longs | 0 |
| Mentions exactes « Photo à fournir » | 0 |
| Licences « À COMPLÉTER » | 10 |
| Prix invalides / promos sans prix initial | 0 / 1 |
| JSON-LD statique / fiches produit | 0 / 0 erreur(s) |
| Accessibilité des pages HTML | 0 erreur(s) |

## Images et doublons

11 images sont partagées entre plusieurs fiches. Il s’agit de doublons fonctionnels à vérifier, pas de doublons de produits : les identifiants et les noms normalisés sont uniques.

| Image | Produits concernés |
|---|---|
| `https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e` | m4 — Bureau réglable assis-debout, d5 — Rideaux occultants thermiques |
| `https://images.unsplash.com/photo-1519710164239-da123dc03ef4` | d4 — Tapis de salon 160 × 230 cm, d7 — Lot de coussins décoratifs |
| `https://images.unsplash.com/photo-1570222094114-d054a817e56b` | c1 — Robot cuisine multifonction 1200W, c3 — Blender haute puissance |
| `https://images.unsplash.com/photo-1581147036324-c1c2aebd8d1` | b3 — Scie circulaire 1200 W, b7 — Ponceuse excentrique 300 W |
| `https://images.unsplash.com/photo-1581578731548-c64695cc6952` | g2 — Aspirateur balai sans fil, cl4 — Purificateur d’air HEPA connecté |
| `https://images.unsplash.com/photo-1584622650111-993a426fbf0a` | g5 — Aspirateur robot connecté, cl3 — Déshumidificateur 20 L par jour, cl7 — Radiateur soufflant céramique connecté |
| `https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e` | j5 — Serre de jardin 6 m², j7 — Récupérateur d’eau de pluie 300 L |
| `https://images.unsplash.com/photo-1600210492486-724fe5c67fb0` | d3 — Miroir mural rond 80 cm, d6 — Vase décoratif en céramique |
| `https://images.unsplash.com/photo-1612817159949-195b6eb9e31a` | i1 — Imprimante laser B415 4-en-1 Mono 47ppm R/V LAN/WiFi, i2 — Imprimante laser B310 Mono 40ppm R/V LAN/WiFi, i3 — Unité stabilisatrice à roulettes pour imprimante Brother HL-S7000DN, i4 — Imprimante 4-en-1 laser monochrome 40 ppm USB/LAN/WiFi, i5 — Imprimante 4-en-1 couleur 15/10 ppm rechargeable LAN/WiFi, i6 — Imprimante 3-en-1 photo MegaTank USB/WiFi AirPrint, i7 — Imprimante laser monochrome 40 ppm recto/verso USB/LAN/WiFi, i8 — Imprimante multifonction jet d’encre 4 en 1 MAXIFY GX7140, i9 — Imprimante multifonction monochrome Laser A4 XM3350, i10 — Imprimante multifonction couleur Laser A4 XC4342 |
| `https://images.unsplash.com/photo-1621905251918-48416bd8575a` | b5 — Niveau laser croix avec trépied, cl6 — Climatiseur split inverter 12000 BTU |
| `https://images.unsplash.com/photo-1631545806609-c2b997657e6c` | cl1 — Climatiseur mobile 9000 BTU, cl2 — Ventilateur sur pied silencieux, cl5 — Rafraîchisseur d’air mobile |

6 groupes de fichiers ont le même empreinte SHA-256 dans `docs/assets/` ou `public/images/produits/` :

| Empreinte | Fichiers |
|---|---|
| `12b02f020eec83ab73b7dbbe86600a3a6eb0b28209d89c3d4163f77fbb34e87f` | `public/images/produits/p026.jpg`, `public/images/produits/p030.jpg` |
| `3822094b01d27d10d660db386d5282509e9c8ed38ff6d60f424807b6d7dafd8d` | `public/images/produits/p002.jpg`, `public/images/produits/p004.jpg` |
| `7371ddba44a4e434c830d285e3a4b00409097139c3f85f2c840e5feb5bf535c8` | `public/images/produits/p029.jpg`, `public/images/produits/p033.jpg` |
| `7d781509514b8d13c5c3824a3e521069df31e9416a0ce73d68c79fc2ebf4540f` | `public/images/produits/p001.jpg`, `public/images/produits/p003.jpg`, `public/images/produits/p005.jpg` |
| `8d5b40d80bb29bf6bed223363d746512dcd2f12a2ae7a14a410bbc4006764eb2` | `public/images/produits/p027.jpg`, `public/images/produits/p035.jpg` |
| `eeb080e7d83cefa43642ccc4c4131f64220b0609f439cac756d5054a3f1ee694` | `public/images/produits/p020.jpg`, `public/images/produits/p032.jpg` |

Les images locales du catalogue sont toutes présentes. Les fichiers dupliqués de `public/images/produits/` ne sont pas référencés par le site statique `docs/`.

## Alt et mentions photo

83 alt produits ont été générés avec la fonction réelle `altProduit()` ; aucun alt vide, générique ou dépassant 125 caractères.

Les pages HTML statiques ne contiennent aucune image sans `alt`. Les 73 images Unsplash restent des candidates à qualifier comme photos d’illustration.

La mention exacte « Photo à fournir » est absente (0 occurrence). La mention « Photo d’illustration » est également absente de `main` (0 occurrence).

10 licences des photos locales sont encore « À COMPLÉTER » :

- t1 - Trottinette électrique 110 Pro Dakar 1800W 48V/18Ah
- t2 - Trottinette électrique 120a 650W 40km noir
- t3 - Trottinette électrique TX2 double moteur 500 W
- t4 - Trottinette électrique 80N EVO+ gris
- t5 - Chambre à air pour trottinettes électriques 10 pouces
- t6 - Trottinette électrique Evo9 Fighter 7,5 A 400W Gris/Rose
- t7 - Trottinette électrique GT3 Max 400 W noir
- t8 - Casque de protection avec feu de route et stop taille S/M (54-58)
- t9 - Casque de protection avec feu de route et stop taille L/XL (58-61)
- t10 - Trottinette électrique 100A Sport 750W Noir

## Prix

0 prix invalides ou incohérents ont été détectés.

- **t2 — Trottinette électrique 120a 650W 40km noir** : prix 439 €, badge Promo présent, mais prix initial absent ou inférieur au prix courant.

## JSON-LD

12 blocs JSON-LD statiques ont été parsés et validés. 83 fiches produit dynamiques ont été exécutées avec le code réel de `docs/assets/app.js` ; leurs noms, images, marques, prix EUR et disponibilités sont cohérents.

## Accessibilité

12 pages HTML ont été contrôlées : langue, identifiants uniques, alt, étiquettes de champs et ancres internes. 0 erreur(s) détectée(s).

## Actions à valider

- Fournir ou attribuer des photos spécifiques aux fiches partageant une image.
- Déduire les copies strictement identiques si les fichiers de `public/images/produits/` doivent être conservés.
- Compléter les licences des dix photos locales.
- Confirmer le prix initial de **t2 — Trottinette électrique 120a 650W 40km noir**, ou retirer le badge Promo si aucun prix barré ne doit être affiché.
- Ne pas remplacer les photos par des illustrations génériques sans validation métier.
