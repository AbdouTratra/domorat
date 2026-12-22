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

La version statique ne traite aucun paiement et ne crée aucun compte. Le formulaire de contact ouvre la messagerie du visiteur. Pour les fonctions dynamiques, utilisez l’application Next.js configurée avec Gmail et Auth0.
