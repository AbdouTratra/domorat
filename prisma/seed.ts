// Données de démonstration — lancez avec : npm run db:seed
import { PrismaClient, Categorie } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import bcrypt from 'bcryptjs';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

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
      marque: 'ViewSonic', prix: 214.49, stock: 24,
      description: 'Écran 27 pouces 4K UHD, dalle IPS, 99% sRGB, idéal création et bureautique.',
      images: [],
      specs: { 'Taille': '27 pouces', 'Résolution': '3840x2160', 'Garantie': '3 ans' },
    },
    {
      slug: 'perceuse-visseuse-18v', nom: 'Perceuse-visseuse sans fil 18V', categorie: Categorie.BRICOLAGE,
      marque: 'Bosch', prix: 96.85, stock: 40,
      description: 'Perceuse-visseuse 18V avec 2 batteries, mandrin auto-serrant et 20 positions de couple.',
      images: ['/images/produits/b1-bosch-perceuse-visseuse-18v.jpg'],
      specs: { 'Tension': '18V', 'Couple': '55 Nm', 'Poids': '1,4 kg' },
    },
    {
      slug: 'canape-3-places-tissu', nom: 'Canapé 3 places en tissu', categorie: Categorie.DECO_INTERIEURE,
      marque: 'MaisonPlus', prix: 454.35, stock: 8,
      description: 'Canapé convertible 3 places, tissu déperlant, pieds en hêtre massif.',
      images: [],
      specs: { 'Dimensions': '210x90x85 cm', 'Réversible': 'Oui' },
    },
    {
      slug: 'matelas-mousse-memoire-160', nom: 'Matelas mousse à mémoire 160x200', categorie: Categorie.LITERIE,
      marque: 'DodoSense', prix: 298.35, stock: 15,
      description: 'Matelas 7 zones de confort, mousse à mémoire de forme, housse déhoussable lavable.',
      images: [],
      specs: { 'Épaisseur': '24 cm', 'Densité': '50 kg/m³' },
    },
    {
      slug: 'robot-cuisine-multifonction', nom: 'Robot cuisine multifonction 1200W', categorie: Categorie.CUISINE,
      marque: 'KitchenChef', prix: 181.94, stock: 18,
      description: 'Robot pâtissier 6,5L avec 10 accessoirs, bol inox et variateur de vitesse.',
      images: ['/images/produits/c1-robot-cuisine.jpg'],
      specs: { 'Puissance': '1200W', 'Capacité': '6,5 L' },
    },
    {
      slug: 'four-encastrable-pyrolyse', nom: 'Four encastrable pyrolyse 71L', categorie: Categorie.GROS_ELECTROMENAGER,
      marque: 'ElectroLine', prix: 356.85, stock: 10,
      description: 'Four pyrolyse 71L, 10 modes de cuisson, écran tactile et porte froide 4 vitres.',
      images: [],
      specs: { 'Volume': '71 L', 'Nettoyage': 'Pyrolyse', 'Classe': 'A+' },
    },
    {
      slug: 'climatiseur-mobile-9000btu', nom: 'Climatiseur mobile 9000 BTU', categorie: Categorie.CLIMATISATION,
      marque: 'AirFresh', prix: 252.85, stock: 12,
      description: 'Climatiseur mobile 3-en-1 (froid, déshumidificateur, ventilateur), télécommande incluse.',
      images: [],
      specs: { 'Puissance': '9000 BTU', 'Surface': 'jusqu\'à 30 m²', 'Niveau sonore': '52 dB' },
    },
    {
      slug: 'kit-outillage-108-pieces', nom: 'Kit outillage 108 pièces', categorie: Categorie.BRICOLAGE,
      marque: 'ToolMaster', prix: 58.44, stock: 30,
      description: 'Coffret complet 108 pièces : tournevis, clés, mèches, marteau, niveau à bulle.',
      images: [],
      specs: { 'Pièces': '108', 'Coffret': 'Aluminium' },
    },

    // ---- Mobilité urbaine ----
    {
      slug: 'trottinette-electrique-110-pro-dakar', nom: 'Trottinette électrique 110 Pro Dakar 1800W 48V/18Ah', categorie: Categorie.MOBILITE_URBANE,
      marque: 'YEEP.ME', prix: 714.35, stock: 6,
      description: 'Trottinette électrique puissante 1800W, batterie 48V/18Ah, pneumatiques tout-terrain.',
      images: ['/images/produits/t1-dakar.png'],
      specs: { 'Puissance': '1800W', 'Batterie': '48V/18Ah' },
    },
    {
      slug: 'trottinette-electrique-120a-650w', nom: 'Trottinette électrique 120a 650W 40km noir', categorie: Categorie.MOBILITE_URBANE,
      marque: 'YEEP.ME', prix: 487.44, stock: 8,
      description: 'Trottinette électrique 650W, autonomie jusqu\u2019à 40 km, pliable.',
      images: ['/images/produits/t2-120a-noir.jpg'],
      specs: { 'Puissance': '650W', 'Autonomie': '40 km' },
    },
    {
      slug: 'trottinette-electrique-fantic-tx2', nom: 'Trottinette électrique TX2 double moteur 500 W', categorie: Categorie.MOBILITE_URBANE,
      marque: 'FANTIC', prix: 337.94, stock: 5,
      description: 'Trottinette double moteur 500W, suspensions avant et arrière, écran LCD.',
      images: [],
      specs: { 'Moteurs': 'Double 500W', 'Écran': 'LCD' },
    },
    {
      slug: 'trottinette-electrique-80n-evo-plus', nom: 'Trottinette électrique 80N EVO+ gris', categorie: Categorie.MOBILITE_URBANE,
      marque: 'YEEP.ME', prix: 272.35, stock: 10,
      description: 'Trottinette EVO+ légère et compacte, idéale pour les trajets quotidiens.',
      images: ['/images/produits/t4-80n-evo-gris.png'],
      specs: { 'Modèle': '80N EVO+' },
    },
    {
      slug: 'chambre-a-air-trottinette-10', nom: 'Chambre à air pour trottinettes électriques 10"', categorie: Categorie.MOBILITE_URBANE,
      marque: 'CASR', prix: 8.44, stock: 40,
      description: 'Chambre à air de rechange pour roues de trottinettes électriques 10 pouces.',
      images: ['/images/produits/t5-chambre-a-air-10-pouces.png'],
      specs: { 'Taille': '10 pouces' },
    },
    {
      slug: 'trottinette-momodesign-evo9-fighter', nom: 'Trottinette électrique Evo9 Fighter 7,5 A 400W Gris/Rose', categorie: Categorie.MOBILITE_URBANE,
      marque: 'MOMODESIGN', prix: 422.49, stock: 4,
      description: 'Trottinette Evo9 Fighter au design signé MomoDesign, batterie 7,5 Ah, moteur 400W.',
      images: ['/images/produits/t6-evo9-fighter-gris-rose.webp'],
      specs: { 'Puissance': '400W', 'Batterie': '7,5 Ah' },
    },
    {
      slug: 'trottinette-navee-gt3-max', nom: 'Trottinette électrique GT3 Max 400 W noir', categorie: Categorie.MOBILITE_URBANE,
      marque: 'NAVEE', prix: 486.85, stock: 7,
      description: 'Trottinette GT3 Max, moteur 400W, freinage double et guidon pliable.',
      images: ['/images/produits/t7-navee-gt3-max-noir.png'],
      specs: { 'Puissance': '400W', 'Freinage': 'Double' },
    },
    {
      slug: 'casque-protection-yeep-s-m', nom: 'Casque de protection avec feu de route et stop taille S/M (54-58)', categorie: Categorie.MOBILITE_URBANE,
      marque: 'YEEP.ME', prix: 51.94, stock: 20,
      description: 'Casque de protection avec feux de route et stop arrière, taille S/M (54-58 cm).',
      images: ['/images/produits/t8-casque-h60-s-m.jpg'],
      specs: { 'Taille': 'S/M (54-58)', 'Éclairage': 'Avant + stop' },
    },
    {
      slug: 'casque-protection-yeep-l-xl', nom: 'Casque de protection avec feu de route et stop taille L/XL (58-61)', categorie: Categorie.MOBILITE_URBANE,
      marque: 'YEEP.ME', prix: 51.94, stock: 18,
      description: 'Casque de protection avec feux de route et stop arrière, taille L/XL (58-61 cm).',
      images: ['/images/produits/t9-casque-h60-l-xl.jpg'],
      specs: { 'Taille': 'L/XL (58-61)', 'Éclairage': 'Avant + stop' },
    },
    {
      slug: 'trottinette-electrique-100a-sport', nom: 'Trottinette électrique 100A Sport 750W Noir', categorie: Categorie.MOBILITE_URBANE,
      marque: 'YEEP.ME', prix: 447.85, stock: 6,
      description: 'Trottinette 100A Sport, moteur 750W, construction renforcée pour un usage intensif.',
      images: ['/images/produits/t10-100a-sport-noir.jpg'],
      specs: { 'Puissance': '750W', 'Usage': 'Sport' },
    },

    // ---- Périphériques & impression ----
    {
      slug: 'imprimante-xerox-b415', nom: 'Imprimante laser B415 4-en-1 Mono 47ppm R/V LAN/WiFi', categorie: Categorie.PERIPHERIQUES,
      marque: 'Xerox', prix: 779.94, stock: 5,
      description: 'Imprimante laser monochrome 4-en-1 (impression, copie, scan, fax), 47 ppm recto/verso.',
      images: [],
      specs: { 'Vitesse': '47 ppm', 'Fonctions': '4-en-1', 'Connectivité': 'LAN/WiFi' },
    },
    {
      slug: 'imprimante-xerox-b310v', nom: 'Imprimante laser B310 Mono 40ppm R/V LAN/WiFi', categorie: Categorie.PERIPHERIQUES,
      marque: 'Xerox', prix: 191.69, stock: 9,
      description: 'Imprimante laser monochrome 40 ppm avec impression recto/verso automatique.',
      images: [],
      specs: { 'Vitesse': '40 ppm', 'Recto/verso': 'Automatique' },
    },
    {
      slug: 'unite-stabilisatrice-brother-sb7100', nom: 'Unité stabilisatrice à roulettes pour imprimante Brother HL-S7000DN', categorie: Categorie.PERIPHERIQUES,
      marque: 'BROTHER', prix: 360.69, stock: 3,
      description: 'Unité stabilisatrice mobile à roulettes pour imprimante Brother HL-S7000DN.',
      images: ['/images/produits/i3-chariot-brother-sb7100.jpg'],
      specs: { 'Compatible': 'Brother HL-S7000DN', 'Mobilité': 'Roulettes' },
    },
    {
      slug: 'imprimante-canon-mf465dw', nom: 'Imprimante 4-en-1 laser monochrome 40 ppm USB/LAN/WiFi', categorie: Categorie.PERIPHERIQUES,
      marque: 'CANON', prix: 445.19, stock: 8,
      description: 'Multifonction laser monochrome 4-en-1, 40 ppm, USB/LAN/WiFi.',
      images: [],
      specs: { 'Vitesse': '40 ppm', 'Fonctions': '4-en-1' },
    },
    {
      slug: 'imprimante-canon-gx2040', nom: 'Imprimante 4-en-1 couleur 15/10 ppm rechargeable LAN/WiFi', categorie: Categorie.PERIPHERIQUES,
      marque: 'CANON', prix: 230.69, stock: 10,
      description: 'Multifonction couleur à réservoirs rechargeables, 15/10 ppm, LAN/WiFi.',
      images: [],
      specs: { 'Vitesse': '15/10 ppm', 'Encre': 'Rechargeable' },
    },
    {
      slug: 'imprimante-canon-g640', nom: 'Imprimante 3-en-1 photo MegaTank USB/WiFi AirPrint', categorie: Categorie.PERIPHERIQUES,
      marque: 'CANON', prix: 400.39, stock: 7,
      description: 'Imprimante 3-en-1 photo MegaTank, qualité photo, compatible AirPrint.',
      images: [],
      specs: { 'Fonctions': '3-en-1', 'Photo': 'Oui', 'AirPrint': 'Oui' },
    },
    {
      slug: 'imprimante-canon-lbp246dw', nom: 'Imprimante laser monochrome 40 ppm recto/verso USB/LAN/WiFi', categorie: Categorie.PERIPHERIQUES,
      marque: 'CANON', prix: 256.69, stock: 11,
      description: 'Imprimante laser monochrome compacte, 40 ppm, recto/verso automatique.',
      images: [],
      specs: { 'Vitesse': '40 ppm', 'Recto/verso': 'Automatique' },
    },
    {
      slug: 'imprimante-canon-gx7140', nom: 'Imprimante multifonction jet d\u2019encre 4 en 1 MAXIFY GX7140', categorie: Categorie.PERIPHERIQUES,
      marque: 'CANON', prix: 499.85, stock: 6,
      description: 'Multifonction jet d\u2019encre MAXIFY 4-en-1 pour bureaux exigeants.',
      images: [],
      specs: { 'Fonctions': '4-en-1', 'Gamme': 'MAXIFY' },
    },
    {
      slug: 'imprimante-lexmark-xm3350', nom: 'Imprimante multifonction monochrome Laser A4 XM3350', categorie: Categorie.PERIPHERIQUES,
      marque: 'LEXMARK', prix: 1169.94, stock: 3,
      description: 'Multifonction laser monochrome A4 XM3350 pour volumes importants.',
      images: [],
      specs: { 'Format': 'A4', 'Couleur': 'Monochrome' },
    },
    {
      slug: 'imprimante-lexmark-xc4342', nom: 'Imprimante multifonction couleur Laser A4 XC4342', categorie: Categorie.PERIPHERIQUES,
      marque: 'LEXMARK', prix: 1189.44, stock: 3,
      description: 'Multifonction laser couleur A4 XC4342, haute capacité.',
      images: [],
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
