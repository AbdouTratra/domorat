# Version HTML statique Domorat

Cette version est autonome et ne modifie pas l’application Next.js.

## Ouvrir le site

Ouvrez `index.html` dans un navigateur, ou servez le dossier avec un serveur HTTP local :

```bash
python3 -m http.server 8080 --directory static
```

Puis ouvrez `http://localhost:8080`.

## Contenu

- Accueil et catégories
- Catalogue avec recherche, filtres et tri
- Fiches produits
- Panier persistant dans le navigateur
- Pages À propos, Contact, FAQ, Livraison, Retours, CGV, Confidentialité et Mentions légales

La version statique ne traite aucun paiement et ne crée aucun compte. Pour les fonctions dynamiques, utilisez l’application Next.js configurée avec Gmail et Auth0.

## Formspree pour recevoir les demandes

1. Créez un formulaire sur [Formspree](https://formspree.io/) et choisissez votre adresse e-mail de notification.
2. Copiez son URL, généralement `https://formspree.io/f/votre-formulaire`.
3. Collez cette URL dans `assets/config.js` :

```js
window.DOMORAT_FORMSPREE_ENDPOINT = 'https://formspree.io/f/votre-formulaire';
```

Le formulaire de contact et les demandes de commande envoyées depuis le panier utiliseront alors Formspree. Sans configuration, le formulaire ouvre la messagerie du visiteur.
