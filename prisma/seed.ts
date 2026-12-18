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
      marque: 'ViewSonic', prix: 214.49, prixBarre: 329.99, stock: 24,
      description: 'Écran 27 pouces 4K UHD, dalle IPS, 99% sRGB, idéal création et bureautique.',
      images: ['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80'],
      specs: { 'Taille': '27 pouces', 'Résolution': '3840x2160', 'Garantie': '3 ans' },
    },
    {
      slug: 'perceuse-visseuse-18v', nom: 'Perceuse-visseuse sans fil 18V', categorie: Categorie.BRICOLAGE,
      marque: 'Bosch', prix: 96.85, prixBarre: 149.00, stock: 40,
      description: 'Perceuse-visseuse 18V avec 2 batteries, mandrin auto-serrant et 20 positions de couple.',
      images: ['https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=800&q=80'],
      specs: { 'Tension': '18V', 'Couple': '55 Nm', 'Poids': '1,4 kg' },
    },
    {
      slug: 'canape-3-places-tissu', nom: 'Canapé 3 places en tissu', categorie: Categorie.DECO_INTERIEURE,
      marque: 'MaisonPlus', prix: 454.35, prixBarre: 699.00, stock: 8,
      description: 'Canapé convertible 3 places, tissu déperlant, pieds en hêtre massif.',
      images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80'],
      specs: { 'Dimensions': '210x90x85 cm', 'Réversible': 'Oui' },
    },
    {
      slug: 'matelas-mousse-memoire-160', nom: 'Matelas mousse à mémoire 160x200', categorie: Categorie.LITERIE,
      marque: 'DodoSense', prix: 298.35, prixBarre: 459.00, stock: 15,
      description: 'Matelas 7 zones de confort, mousse à mémoire de forme, housse déhoussable lavable.',
      images: ['https://images.unsplash.com/photo-1505693416388-ac5aa984676b?w=800&q=80'],
      specs: { 'Épaisseur': '24 cm', 'Densité': '50 kg/m³' },
    },
    {
      slug: 'robot-cuisine-multifonction', nom: 'Robot cuisine multifonction 1200W', categorie: Categorie.CUISINE,
      marque: 'KitchenChef', prix: 181.94, prixBarre: 279.90, stock: 18,
      description: 'Robot pâtissier 6,5L avec 10 accessoirs, bol inox et variateur de vitesse.',
      images: ['https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=800&q=80'],
      specs: { 'Puissance': '1200W', 'Capacité': '6,5 L' },
    },
    {
      slug: 'four-encastrable-pyrolyse', nom: 'Four encastrable pyrolyse 71L', categorie: Categorie.GROS_ELECTROMENAGER,
      marque: 'ElectroLine', prix: 356.85, prixBarre: 549.00, stock: 10,
      description: 'Four pyrolyse 71L, 10 modes de cuisson, écran tactile et porte froide 4 vitres.',
      images: ['https://images.unsplash.com/photo-1622288432450-1d4283d3e10f?w=800&q=80'],
      specs: { 'Volume': '71 L', 'Nettoyage': 'Pyrolyse', 'Classe': 'A+' },
    },
    {
      slug: 'climatiseur-mobile-9000btu', nom: 'Climatiseur mobile 9000 BTU', categorie: Categorie.CLIMATISATION,
      marque: 'AirFresh', prix: 252.85, prixBarre: 389.00, stock: 12,
      description: 'Climatiseur mobile 3-en-1 (froid, déshumidificateur, ventilateur), télécommande incluse.',
      images: ['https://images.unsplash.com/photo-1631545806609-c2b997657e6c?w=800&q=80'],
      specs: { 'Puissance': '9000 BTU', 'Surface': 'jusqu\'à 30 m²', 'Niveau sonore': '52 dB' },
    },
    {
      slug: 'kit-outillage-108-pieces', nom: 'Kit outillage 108 pièces', categorie: Categorie.BRICOLAGE,
      marque: 'ToolMaster', prix: 58.44, prixBarre: 89.90, stock: 30,
      description: 'Coffret complet 108 pièces : tournevis, clés, mèches, marteau, niveau à bulle.',
      images: ['https://images.unsplash.com/photo-1581244277943-fe4a9c777189?w=800&q=80'],
      specs: { 'Pièces': '108', 'Coffret': 'Aluminium' },
    },

    // ---- Mobilité urbaine ----
    {
      slug: 'trottinette-electrique-110-pro-dakar', nom: 'Trottinette électrique 110 Pro Dakar 1800W 48V/18Ah', categorie: Categorie.MOBILITE_URBANE,
      marque: 'YEEP.ME', prix: 714.35, prixBarre: 1099.00, stock: 6,
      description: 'Trottinette électrique puissante 1800W, batterie 48V/18Ah, pneumatiques tout-terrain.',
      images: ['https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=800&q=80'],
      specs: { 'Puissance': '1800W', 'Batterie': '48V/18Ah' },
    },
    {
      slug: 'trottinette-electrique-120a-650w', nom: 'Trottinette électrique 120a 650W 40km noir', categorie: Categorie.MOBILITE_URBANE,
      marque: 'YEEP.ME', prix: 487.44, prixBarre: 749.90, stock: 8,
      description: 'Trottinette électrique 650W, autonomie jusqu\u2019à 40 km, pliable.',
      images: ['https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=800&q=80'],
      specs: { 'Puissance': '650W', 'Autonomie': '40 km' },
    },
    {
      slug: 'trottinette-electrique-fantic-tx2', nom: 'Trottinette électrique TX2 double moteur 500 W', categorie: Categorie.MOBILITE_URBANE,
      marque: 'FANTIC', prix: 337.94, prixBarre: 519.90, stock: 5,
      description: 'Trottinette double moteur 500W, suspensions avant et arrière, écran LCD.',
      images: ['https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800&q=80'],
      specs: { 'Moteurs': 'Double 500W', 'Écran': 'LCD' },
    },
    {
      slug: 'trottinette-electrique-80n-evo-plus', nom: 'Trottinette électrique 80N EVO+ gris', categorie: Categorie.MOBILITE_URBANE,
      marque: 'YEEP.ME', prix: 272.35, prixBarre: 419.00, stock: 10,
      description: 'Trottinette EVO+ légère et compacte, idéale pour les trajets quotidiens.',
      images: ['https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=800&q=80'],
      specs: { 'Modèle': '80N EVO+' },
    },
    {
      slug: 'chambre-a-air-trottinette-10', nom: 'Chambre à air pour trottinettes électriques 10"', categorie: Categorie.MOBILITE_URBANE,
      marque: 'CASR', prix: 8.44, prixBarre: 12.99, stock: 40,
      description: 'Chambre à air de rechange pour roues de trottinettes électriques 10 pouces.',
      images: ['https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=800&q=80'],
      specs: { 'Taille': '10 pouces' },
    },
    {
      slug: 'trottinette-momodesign-evo9-fighter', nom: 'Trottinette électrique Evo9 Fighter 7,5 A 400W Gris/Rose', categorie: Categorie.MOBILITE_URBANE,
      marque: 'MOMODESIGN', prix: 422.49, prixBarre: 649.99, stock: 4,
      description: 'Trottinette Evo9 Fighter au design signé MomoDesign, batterie 7,5 Ah, moteur 400W.',
      images: ['https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800&q=80'],
      specs: { 'Puissance': '400W', 'Batterie': '7,5 Ah' },
    },
    {
      slug: 'trottinette-navee-gt3-max', nom: 'Trottinette électrique GT3 Max 400 W noir', categorie: Categorie.MOBILITE_URBANE,
      marque: 'NAVEE', prix: 486.85, prixBarre: 749.00, stock: 7,
      description: 'Trottinette GT3 Max, moteur 400W, freinage double et guidon pliable.',
      images: ['https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=800&q=80'],
      specs: { 'Puissance': '400W', 'Freinage': 'Double' },
    },
    {
      slug: 'casque-protection-yeep-s-m', nom: 'Casque de protection avec feu de route et stop taille S/M (54-58)', categorie: Categorie.MOBILITE_URBANE,
      marque: 'YEEP.ME', prix: 51.94, prixBarre: 79.90, stock: 20,
      description: 'Casque de protection avec feux de route et stop arrière, taille S/M (54-58 cm).',
      images: ['https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?w=800&q=80'],
      specs: { 'Taille': 'S/M (54-58)', 'Éclairage': 'Avant + stop' },
    },
    {
      slug: 'casque-protection-yeep-l-xl', nom: 'Casque de protection avec feu de route et stop taille L/XL (58-61)', categorie: Categorie.MOBILITE_URBANE,
      marque: 'YEEP.ME', prix: 51.94, prixBarre: 79.90, stock: 18,
      description: 'Casque de protection avec feux de route et stop arrière, taille L/XL (58-61 cm).',
      images: ['https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?w=800&q=80'],
      specs: { 'Taille': 'L/XL (58-61)', 'Éclairage': 'Avant + stop' },
    },
    {
      slug: 'trottinette-electrique-100a-sport', nom: 'Trottinette électrique 100A Sport 750W Noir', categorie: Categorie.MOBILITE_URBANE,
      marque: 'YEEP.ME', prix: 447.85, prixBarre: 689.00, stock: 6,
      description: 'Trottinette 100A Sport, moteur 750W, construction renforcée pour un usage intensif.',
      images: ['https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=800&q=80'],
      specs: { 'Puissance': '750W', 'Usage': 'Sport' },
    },

    // ---- Périphériques & impression ----
    {
      slug: 'imprimante-xerox-b415', nom: 'Imprimante laser B415 4-en-1 Mono 47ppm R/V LAN/WiFi', categorie: Categorie.PERIPHERIQUES,
      marque: 'Xerox', prix: 779.94, prixBarre: 1199.90, stock: 5,
      description: 'Imprimante laser monochrome 4-en-1 (impression, copie, scan, fax), 47 ppm recto/verso.',
      images: ['https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?w=800&q=80'],
      specs: { 'Vitesse': '47 ppm', 'Fonctions': '4-en-1', 'Connectivité': 'LAN/WiFi' },
    },
    {
      slug: 'imprimante-xerox-b310v', nom: 'Imprimante laser B310 Mono 40ppm R/V LAN/WiFi', categorie: Categorie.PERIPHERIQUES,
      marque: 'Xerox', prix: 191.69, prixBarre: 294.90, stock: 9,
      description: 'Imprimante laser monochrome 40 ppm avec impression recto/verso automatique.',
      images: ['https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?w=800&q=80'],
      specs: { 'Vitesse': '40 ppm', 'Recto/verso': 'Automatique' },
    },
    {
      slug: 'unite-stabilisatrice-brother-sb7100', nom: 'Unité stabilisatrice à roulettes pour imprimante Brother HL-S7000DN', categorie: Categorie.PERIPHERIQUES,
      marque: 'BROTHER', prix: 360.69, prixBarre: 554.90, stock: 3,
      description: 'Unité stabilisatrice mobile à roulettes pour imprimante Brother HL-S7000DN.',
      images: ['https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?w=800&q=80'],
      specs: { 'Compatible': 'Brother HL-S7000DN', 'Mobilité': 'Roulettes' },
    },
    {
      slug: 'imprimante-canon-mf465dw', nom: 'Imprimante 4-en-1 laser monochrome 40 ppm USB/LAN/WiFi', categorie: Categorie.PERIPHERIQUES,
      marque: 'CANON', prix: 445.19, prixBarre: 684.90, stock: 8,
      description: 'Multifonction laser monochrome 4-en-1, 40 ppm, USB/LAN/WiFi.',
      images: ['https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?w=800&q=80'],
      specs: { 'Vitesse': '40 ppm', 'Fonctions': '4-en-1' },
    },
    {
      slug: 'imprimante-canon-gx2040', nom: 'Imprimante 4-en-1 couleur 15/10 ppm rechargeable LAN/WiFi', categorie: Categorie.PERIPHERIQUES,
      marque: 'CANON', prix: 230.69, prixBarre: 354.90, stock: 10,
      description: 'Multifonction couleur à réservoirs rechargeables, 15/10 ppm, LAN/WiFi.',
      images: ['https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?w=800&q=80'],
      specs: { 'Vitesse': '15/10 ppm', 'Encre': 'Rechargeable' },
    },
    {
      slug: 'imprimante-canon-g640', nom: 'Imprimante 3-en-1 photo MegaTank USB/WiFi AirPrint', categorie: Categorie.PERIPHERIQUES,
      marque: 'CANON', prix: 400.39, prixBarre: 615.99, stock: 7,
      description: 'Imprimante 3-en-1 photo MegaTank, qualité photo, compatible AirPrint.',
      images: ['https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?w=800&q=80'],
      specs: { 'Fonctions': '3-en-1', 'Photo': 'Oui', 'AirPrint': 'Oui' },
    },
    {
      slug: 'imprimante-canon-lbp246dw', nom: 'Imprimante laser monochrome 40 ppm recto/verso USB/LAN/WiFi', categorie: Categorie.PERIPHERIQUES,
      marque: 'CANON', prix: 256.69, prixBarre: 394.90, stock: 11,
      description: 'Imprimante laser monochrome compacte, 40 ppm, recto/verso automatique.',
      images: ['https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?w=800&q=80'],
      specs: { 'Vitesse': '40 ppm', 'Recto/verso': 'Automatique' },
    },
    {
      slug: 'imprimante-canon-gx7140', nom: 'Imprimante multifonction jet d\u2019encre 4 en 1 MAXIFY GX7140', categorie: Categorie.PERIPHERIQUES,
      marque: 'CANON', prix: 499.85, prixBarre: 769.00, stock: 6,
      description: 'Multifonction jet d\u2019encre MAXIFY 4-en-1 pour bureaux exigeants.',
      images: ['https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?w=800&q=80'],
      specs: { 'Fonctions': '4-en-1', 'Gamme': 'MAXIFY' },
    },
    {
      slug: 'imprimante-lexmark-xm3350', nom: 'Imprimante multifonction monochrome Laser A4 XM3350', categorie: Categorie.PERIPHERIQUES,
      marque: 'LEXMARK', prix: 1169.94, prixBarre: 1799.90, stock: 3,
      description: 'Multifonction laser monochrome A4 XM3350 pour volumes importants.',
      images: ['https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?w=800&q=80'],
      specs: { 'Format': 'A4', 'Couleur': 'Monochrome' },
    },
    {
      slug: 'imprimante-lexmark-xc4342', nom: 'Imprimante multifonction couleur Laser A4 XC4342', categorie: Categorie.PERIPHERIQUES,
      marque: 'LEXMARK', prix: 1189.44, prixBarre: 1829.90, stock: 3,
      description: 'Multifonction laser couleur A4 XC4342, haute capacité.',
      images: ['https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?w=800&q=80'],
      specs: { 'Format': 'A4', 'Couleur': 'Oui' },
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

  console.log('✅ Seed terminé : comptes démo (client@demo.fr / admin@demo.fr, mdp : demo1234), 28 produits, avis.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
