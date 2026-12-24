# Outils d’audit du catalogue

Ces fichiers sont des outils de contrôle uniquement. Ils ne modifient ni les produits, ni les images, ni les prix.

## Fichiers

- `doublons.js` : détecte les doublons potentiels par référence, nom normalisé et image.
- `images.js` : signale les alt vides, génériques ou potentiellement incohérents, ainsi que les images partagées.
- `carte-produit.html` : gabarte de carte produit avec emplacements `A_COMPLETER`.
- `carte-produit.css` : styles responsive, mode sombre, focus visible et `prefers-reduced-motion`.

## Utilisation

Ouvrez une page de catégorie, puis collez le contenu de `doublons.js` ou `images.js` dans la console du navigateur.

## Résultat de l’audit initial

- 83 produits analysés.
- 0 doublon exact par identifiant ou nom normalisé.
- 15 groupes d’images partagées entre des fiches différentes à vérifier.

Pour les corrections définitives, fournir les vraies images et renseigner les licences dans `licences.csv`.
