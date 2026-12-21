// Options du back-office next-admin (https://next-admin.js.org)
import type { NextAdminOptions } from '@premieroctet/next-admin';

export const options: NextAdminOptions = {
  title: 'Domorat — Administration',
  model: {
    User: {
      title: 'Clients',
      list: {
        display: ['nom', 'email', 'role', 'badgesFidelite'],
        search: ['nom', 'email'],
        filters: [{ name: 'Admins', active: false, value: { role: { equals: 'ADMIN' } } }],
      },
      // Le mot de passe (hash bcrypt) n'est jamais exposé ni éditable ici
      edit: {
        display: ['nom', 'email', 'role', 'adresse', 'ville', 'codePostal', 'pays', 'badgesFidelite'],
      },
    },
    Product: {
      title: 'Produits',
      list: {
        display: ['nom', 'marque', 'categorie', 'prix', 'prixNormal', 'stock'],
        search: ['nom', 'marque', 'slug'],
        filters: [{ name: 'En stock', active: false, value: { stock: { gt: 0 } } }],
      },
    },
    Order: {
      title: 'Commandes',
      list: {
        display: ['reference', 'user', 'total', 'paymentMethod', 'status', 'createdAt'],
        search: ['reference', 'adresseLivraison'],
        filters: [
          { name: 'En attente de paiement', active: false, value: { status: { equals: 'EN_ATTENTE_PAIEMENT' } } },
          { name: 'Payées', active: false, value: { status: { equals: 'PAYEE' } } },
          { name: 'Virement (facture)', active: false, value: { paymentMethod: { equals: 'BANK_TRANSFER' } } },
        ],
      },
    },
    Review: { title: 'Avis', list: { display: ['product', 'rating', 'comment', 'date'] } },
    ReturnRequest: { title: 'Retours', list: { display: ['order', 'reason', 'status', 'date'] } },
    Invoice: { title: 'Factures', list: { display: ['reference', 'amount', 'status', 'createdAt'] } },
  },
};
