// Données de démonstration — lancez avec : npm run db:seed
import { PrismaClient, Categorie } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // ---- Comptes de démonstration ----
  const password = await bcrypt.hash('demo1234', 10);
  await prisma.user.upsert({
    where: { email: 'client@demo.fr' },
    update: {},
    create: {
      nom: 'Client Démo',
      email: 'client@demo.fr',
      password,
      // Ce client a validé son identité : il peut payer après facture
      isTrustedForInvoice: true,
      adresse: '12 rue des Lilas',
      ville: 'Lyon',
      codePostal: '69003',
      pays: 'France',
    },
  });
  await prisma.user.upsert({
    where: { email: 'admin@demo.fr' },
    update: {},
    create: { nom: 'Admin Démo', email: 'admin@demo.fr', password, role: 'ADMIN' },
  });

  // ---- Produits par catégorie ----
  const produits = [
    {
      slug: 'ecran-27-4k', nom: 'Écran 27" 4K IPS', categorie: Categorie.ELECTRONIQUE,
      marque: 'ViewSonic', prix: 329.99, stock: 24,
      description: 'Écran 27 pouces 4K UHD, dalle IPS, 99% sRGB, idéal création et bureautique.',
      images: ['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80'],
      specs: { 'Taille': '27 pouces', 'Résolution': '3840x2160', 'Garantie': '3 ans' },
    },
    {
      slug: 'perceuse-visseuse-18v', nom: 'Perceuse-visseuse sans fil 18V', categorie: Categorie.BRICOLAGE,
      marque: 'Bosch', prix: 149.0, stock: 40,
      description: 'Perceuse-visseuse 18V avec 2 batteries, mandrin auto-serrant et 20 positions de couple.',
      images: ['https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=800&q=80'],
      specs: { 'Tension': '18V', 'Couple': '55 Nm', 'Poids': '1,4 kg' },
    },
    {
      slug: 'canape-3-places-tissu', nom: 'Canapé 3 places en tissu', categorie: Categorie.DECO_INTERIEURE,
      marque: 'MaisonPlus', prix: 699.0, stock: 8,
      description: 'Canapé convertible 3 places, tissu déperlant, pieds en hêtre massif.',
      images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80'],
      specs: { 'Dimensions': '210x90x85 cm', 'Réversible': 'Oui' },
    },
    {
      slug: 'matelas-mousse-memoire-160', nom: 'Matelas mousse à mémoire 160x200', categorie: Categorie.LITERIE,
      marque: 'DodoSense', prix: 459.0, stock: 15,
      description: 'Matelas 7 zones de confort, mousse à mémoire de forme, housse déhoussable lavable.',
      images: ['https://images.unsplash.com/photo-1505693416388-ac5aa984676b?w=800&q=80'],
      specs: { 'Épaisseur': '24 cm', 'Densité': '50 kg/m³' },
    },
    {
      slug: 'robot-cuisine-multifonction', nom: 'Robot cuisine multifonction 1200W', categorie: Categorie.CUISINE,
      marque: 'KitchenChef', prix: 279.9, stock: 18,
      description: 'Robot pâtissier 6,5L avec 10 accessoirs, bol inox et variateur de vitesse.',
      images: ['https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=800&q=80'],
      specs: { 'Puissance': '1200W', 'Capacité': '6,5 L' },
    },
    {
      slug: 'four-encastrable-pyrolyse', nom: 'Four encastrable pyrolyse 71L', categorie: Categorie.GROS_ELECTROMENAGER,
      marque: 'ElectroLine', prix: 549.0, stock: 10,
      description: 'Four pyrolyse 71L, 10 modes de cuisson, écran tactile et porte froide 4 vitres.',
      images: ['https://images.unsplash.com/photo-1622288432450-1d4283d3e10f?w=800&q=80'],
      specs: { 'Volume': '71 L', 'Nettoyage': 'Pyrolyse', 'Classe': 'A+' },
    },
    {
      slug: 'climatiseur-mobile-9000btu', nom: 'Climatiseur mobile 9000 BTU', categorie: Categorie.CLIMATISATION,
      marque: 'AirFresh', prix: 389.0, stock: 12,
      description: 'Climatiseur mobile 3-en-1 (froid, déshumidificateur, ventilateur), télécommande incluse.',
      images: ['https://images.unsplash.com/photo-1631545806609-c2b997657e6c?w=800&q=80'],
      specs: { 'Puissance': '9000 BTU', 'Surface': 'jusqu\'à 30 m²', 'Niveau sonore': '52 dB' },
    },
    {
      slug: 'kit-outillage-108-pieces', nom: 'Kit outillage 108 pièces', categorie: Categorie.BRICOLAGE,
      marque: 'ToolMaster', prix: 89.9, stock: 30,
      description: 'Coffret complet 108 pièces : tournevis, clés, mèches, marteau, niveau à bulle.',
      images: ['https://images.unsplash.com/photo-1581244277943-fe4a9c777189?w=800&q=80'],
      specs: { 'Pièces': '108', 'Coffret': 'Aluminium' },
    },
  ];

  for (const p of produits) {
    await prisma.product.upsert({ where: { slug: p.slug }, update: {}, create: p });
  }

  // ---- Avis de démonstration ----
  const client = await prisma.user.findUnique({ where: { email: 'client@demo.fr' } });
  const ecran = await prisma.product.findUnique({ where: { slug: 'ecran-27-4k' } });
  const perceuse = await prisma.product.findUnique({ where: { slug: 'perceuse-visseuse-18v' } });
  if (client && ecran) {
    await prisma.review.upsert({
      where: { productId_userId: { productId: ecran.id, userId: client.id } },
      update: {},
      create: { productId: ecran.id, userId: client.id, rating: 5, comment: 'Excellente dalle, couleurs fidèles. Livraison rapide.' },
    });
  }
  if (client && perceuse) {
    await prisma.review.upsert({
      where: { productId_userId: { productId: perceuse.id, userId: client.id } },
      update: {},
      create: { productId: perceuse.id, userId: client.id, rating: 4, comment: 'Très bon rapport qualité/prix, un peu lourde en usage prolongé.' },
    });
  }

  console.log('✅ Seed terminé : comptes démo (client@demo.fr / admin@demo.fr, mdp : demo1234), 8 produits, avis.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
