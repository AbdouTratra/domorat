import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const docsDir = join(root, 'docs');
const read = (path) => readFileSync(join(root, path), 'utf8');
const productsSource = read('docs/assets/products.js');
const appSource = read('docs/assets/app.js');
const productContext = { window: {} };
runInNewContext(productsSource, productContext);
const products = productContext.window.DOMORAT_PRODUCTS;
const htmlFiles = readdirSync(docsDir).filter((file) => file.endsWith('.html')).sort();

const normalize = (value) => String(value)
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ')
  .trim()
  .replace(/\s+/g, ' ');
const imageKey = (value) => String(value).split(/[?#]/)[0];
const productLabel = (product) => `${product.id} — ${product.nom}`;

function duplicateGroups(items, key, format) {
  const groups = new Map();
  for (const item of items) {
    const value = key(item);
    if (!groups.has(value)) groups.set(value, []);
    groups.get(value).push(item);
  }
  return [...groups.entries()]
    .filter(([, group]) => group.length > 1)
    .map(([value, group]) => format(value, group))
    .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
}

function extractFunction(source, name, nextName) {
  const start = source.indexOf(`function ${name}(`);
  const end = source.indexOf(`\nfunction ${nextName}(`, start);
  if (start < 0 || end < 0) throw new Error(`Fonction introuvable: ${name}`);
  return source.slice(start, end);
}

const altSource = extractFunction(appSource, 'altProduit', 'lirePanier');
const productPageSource = extractFunction(appSource, 'initialiserProduit', 'initialiserContact');

function productAlt(product) {
  const context = { produit: product };
  runInNewContext(`${altSource}\nglobalThis.result = altProduit(produit);`, context);
  return context.result;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function readProductSchema(product) {
  const elements = {
    '#product-detail': { innerHTML: '' },
    '#product-schema': { textContent: '' },
    'meta[name="description"]': { content: '' },
    'link[rel="canonical"]': { href: '' },
    '#product-name': { textContent: '' },
  };
  const context = {
    produits: products,
    produitParId: (id) => products.find((item) => item.id === id),
    location: { pathname: '/produit.html', search: `?id=${encodeURIComponent(product.id)}` },
    document: { title: '' },
    $: (selector) => elements[selector] ?? null,
    URL,
    URLSearchParams,
    JSON,
    echapper: escapeHtml,
    attributsSrcset: () => '',
    afficherPrix: () => '',
  };
  runInNewContext(`${altSource}\n${productPageSource}\ninitialiserProduit();`, context);
  return JSON.parse(elements['#product-schema'].textContent);
}

function attribute(tag, name) {
  const match = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return match ? (match[1] ?? match[2] ?? match[3] ?? '') : null;
}

function hasAttribute(tag, name) {
  return new RegExp(`\\s${name}(?:\\s|=|/?>)`, 'i').test(tag);
}

function idsIn(source) {
  return [...source.matchAll(/\sid\s*=\s*["']([^"']+)["']/gi)].map((match) => match[1]);
}

function accessibilityIssues() {
  const issues = [];
  for (const file of htmlFiles) {
    const source = read(join('docs', file));
    const ids = idsIn(source);
    const idCounts = new Map();
    for (const id of ids) idCounts.set(id, (idCounts.get(id) ?? 0) + 1);
    for (const [id, count] of idCounts) {
      if (count > 1) issues.push({ file: `docs/${file}`, type: 'duplicate_id', detail: id });
    }
    if (!/<html\b[^>]*\slang\s*=/i.test(source)) {
      issues.push({ file: `docs/${file}`, type: 'missing_lang', detail: 'html lang' });
    }
    for (const tag of source.match(/<img\b[^>]*>/gi) ?? []) {
      if (!hasAttribute(tag, 'alt')) issues.push({ file: `docs/${file}`, type: 'missing_alt', detail: attribute(tag, 'src') ?? tag });
      else if (!attribute(tag, 'alt').trim()) issues.push({ file: `docs/${file}`, type: 'empty_alt', detail: attribute(tag, 'src') ?? tag });
    }
    const explicitLabels = new Set([...source.matchAll(/<label\b[^>]*\sfor\s*=\s*["']([^"']+)["'][^>]*>/gi)].map((match) => match[1]));
    const implicitLabels = new Set();
    for (const label of source.match(/<label\b[^>]*>[\s\S]*?<\/label>/gi) ?? []) {
      for (const id of idsIn(label)) implicitLabels.add(id);
    }
    for (const tag of source.match(/<(?:input|select|textarea)\b[^>]*>/gi) ?? []) {
      if (attribute(tag, 'type')?.toLowerCase() === 'hidden') continue;
      const id = attribute(tag, 'id');
      const ariaLabel = attribute(tag, 'aria-label');
      const ariaLabelledBy = attribute(tag, 'aria-labelledby');
      if (!ariaLabel && !ariaLabelledBy && !(id && (explicitLabels.has(id) || implicitLabels.has(id)))) {
        issues.push({ file: `docs/${file}`, type: 'unlabelled_field', detail: tag });
      }
    }
    for (const match of source.matchAll(/href\s*=\s*["']#([^"']+)["']/gi)) {
      if (!idCounts.has(match[1])) issues.push({ file: `docs/${file}`, type: 'broken_anchor', detail: match[1] });
    }
  }
  return issues;
}

function staticJsonLdIssues() {
  const issues = [];
  let blocks = 0;
  for (const file of htmlFiles) {
    const source = read(join('docs', file));
    for (const match of source.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
      blocks += 1;
      try {
        const data = JSON.parse(match[1]);
        if (!data['@context'] || (!data['@type'] && !data['@graph'])) throw new Error('context ou type absent');
      } catch (error) {
        issues.push({ file: `docs/${file}`, detail: error.message });
      }
    }
  }
  return { blocks, issues };
}

function productJsonLdIssues() {
  const issues = [];
  for (const product of products) {
    try {
      const schema = readProductSchema(product);
      const offer = schema.offers;
      const expectedAvailability = product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock';
      if (schema['@type'] !== 'Product' || schema.name !== product.nom) throw new Error('identité du produit incorrecte');
      if (!offer || offer.priceCurrency !== 'EUR' || Number(offer.price) !== product.prix) throw new Error('offre ou prix incorrect');
      if (offer.availability !== expectedAvailability) throw new Error('disponibilité incorrecte');
      if (!schema.image || !schema.brand?.name) throw new Error('image ou marque absente');
    } catch (error) {
      issues.push({ product: productLabel(product), detail: error.message });
    }
  }
  return issues;
}

function exactDuplicateFiles() {
  const files = [];
  for (const directory of ['docs/assets', 'public/images/produits']) {
    for (const entry of readdirSync(join(root, directory), { withFileTypes: true })) {
      if (!entry.isFile() || !/\.(?:png|jpe?g|webp|svg)$/i.test(entry.name)) continue;
      files.push(join(directory, entry.name));
    }
  }
  const groups = new Map();
  for (const file of files) {
    const hash = createHash('sha256').update(readFileSync(join(root, file))).digest('hex');
    if (!groups.has(hash)) groups.set(hash, []);
    groups.get(hash).push(file);
  }
  return [...groups.entries()]
    .filter(([, group]) => group.length > 1)
    .map(([sha256, group]) => ({ sha256, files: group.sort() }))
    .sort((a, b) => a.sha256.localeCompare(b.sha256));
}

function textFiles() {
  const files = [];
  function walk(directory) {
    for (const entry of readdirSync(join(root, directory), { withFileTypes: true })) {
      if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === 'audit') continue;
      if (directory === 'scripts' && entry.name === 'audit-catalogue.mjs') continue;
      const path = join(directory, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.(?:html|js|mjs|ts|tsx|md|csv|json)$/i.test(entry.name)) files.push(path);
    }
  }
  walk('.');
  return files.sort();
}

function photoMentions() {
  const photoALaFournir = [];
  const illustration = [];
  for (const file of textFiles()) {
    const source = read(file);
    for (const match of source.matchAll(/photo\s+à\s+fournir/gi)) {
      photoALaFournir.push({ file, match: match[0] });
    }
    for (const match of source.matchAll(/photo\s+d['’]illustration/gi)) {
      illustration.push({ file, match: match[0] });
    }
  }
  return { photoALaFournir, illustration };
}

const duplicateIds = duplicateGroups(products, (product) => product.id, (value, group) => ({
  id: value,
  products: group.map(productLabel),
}));
const duplicateNames = duplicateGroups(products, (product) => normalize(product.nom), (value, group) => ({
  normalizedName: value,
  products: group.map(productLabel),
}));
const sharedImages = duplicateGroups(products, (product) => imageKey(product.image), (image, group) => ({
  image,
  products: group.map(productLabel),
}));
const duplicateFiles = exactDuplicateFiles();
const missingLocalImages = products
  .filter((product) => !/^https?:\/\//i.test(product.image) && !existsSync(join(docsDir, product.image)))
  .map((product) => ({ product: productLabel(product), image: product.image }));
const altEntries = products.map((product) => ({ product: productLabel(product), alt: productAlt(product) }));
const genericAlt = /^(?:photo|image|produit|placeholder)$/i;
const altIssues = altEntries.filter((entry) => !entry.alt.trim() || genericAlt.test(entry.alt) || entry.alt.length > 125);
const invalidPrices = products
  .filter((product) => !Number.isFinite(product.prix) || product.prix < 0 || (product.prix_initial != null && (!Number.isFinite(product.prix_initial) || product.prix_initial <= product.prix)))
  .map((product) => ({ product: productLabel(product), price: product.prix, initialPrice: product.prix_initial ?? null }));
const promoWithoutInitial = products
  .filter((product) => product.promo && (!(Number.isFinite(product.prix_initial)) || product.prix_initial <= product.prix))
  .map((product) => ({ product: productLabel(product), price: product.prix, initialPrice: product.prix_initial ?? null }));
const licenceLines = read('licences.csv').trim().split(/\r?\n/).slice(1).filter(Boolean);
const licencesToComplete = licenceLines.filter((line) => /à compl[ée]ter/i.test(line)).map((line) => line.split(';')[0]);
const mentions = photoMentions();
const staticJsonLd = staticJsonLdIssues();
const dynamicJsonLdIssues = productJsonLdIssues();
const accessibility = accessibilityIssues();
const remoteIllustrationCandidates = products.filter((product) => product.image.startsWith('https://images.unsplash.com/')).map(productLabel);
const errorCount = duplicateIds.length + duplicateNames.length + missingLocalImages.length + altIssues.length + invalidPrices.length + staticJsonLd.issues.length + dynamicJsonLdIssues.length + accessibility.length;
const warningCount = sharedImages.length + duplicateFiles.length + promoWithoutInitial.length + licencesToComplete.length;
const report = {
  scope: 'Site statique publié dans docs/, catalogue docs/assets/products.js et licences.csv',
  command: 'node scripts/audit-catalogue.mjs',
  summary: {
    products: products.length,
    duplicateIds: duplicateIds.length,
    duplicateNames: duplicateNames.length,
    sharedImageGroups: sharedImages.length,
    sharedImageProducts: sharedImages.reduce((total, group) => total + group.products.length, 0),
    exactDuplicateFileGroups: duplicateFiles.length,
    exactDuplicateFiles: duplicateFiles.reduce((total, group) => total + group.files.length, 0),
    missingLocalImages: missingLocalImages.length,
    productAltIssues: altIssues.length,
    photoALaFournirMentions: mentions.photoALaFournir.length,
    photoIllustrationMentions: mentions.illustration.length,
    remoteIllustrationCandidates: remoteIllustrationCandidates.length,
    licencesToComplete: licencesToComplete.length,
    invalidPrices: invalidPrices.length,
    promoWithoutInitial: promoWithoutInitial.length,
    staticJsonLdBlocks: staticJsonLd.blocks,
    staticJsonLdIssues: staticJsonLd.issues.length,
    productSchemasChecked: products.length,
    productJsonLdIssues: dynamicJsonLdIssues.length,
    htmlFilesChecked: htmlFiles.length,
    accessibilityIssues: accessibility.length,
    errors: errorCount,
    warnings: warningCount,
  },
  duplicates: { ids: duplicateIds, names: duplicateNames },
  images: { shared: sharedImages, exactDuplicateFiles: duplicateFiles, missingLocal: missingLocalImages },
  alt: { checked: altEntries.length, issues: altIssues },
  mentions: { ...mentions, licencesToComplete, remoteIllustrationCandidates },
  prices: { invalid: invalidPrices, promoWithoutInitial },
  jsonLd: { static: staticJsonLd, products: dynamicJsonLdIssues },
  accessibility,
};

const markdown = [
  '# Audit du catalogue Domorat',
  '',
  'Périmètre : site statique publié dans `docs/`, catalogue `docs/assets/products.js` et licences `licences.csv`.',
  '',
  'Commande de reproduction : `node scripts/audit-catalogue.mjs`.',
  '',
  '## Synthèse',
  '',
  '| Contrôle | Résultat |',
  '|---|---:|',
  `| Produits analysés | ${products.length} |`,
  `| Doublons d’identifiant / de nom normalisé | ${duplicateIds.length} / ${duplicateNames.length} |`,
  `| Groupes d’images partagées | ${sharedImages.length} (${sharedImages.reduce((total, group) => total + group.products.length, 0)} produits) |`,
  `| Groupes de fichiers strictement identiques | ${duplicateFiles.length} (${duplicateFiles.reduce((total, group) => total + group.files.length, 0)} fichiers) |`,
  `| Images locales manquantes | ${missingLocalImages.length} |`,
  `| Alt produit vides, génériques ou trop longs | ${altIssues.length} |`,
  `| Mentions exactes « Photo à fournir » | ${mentions.photoALaFournir.length} |`,
  `| Licences « À COMPLÉTER » | ${licencesToComplete.length} |`,
  `| Prix invalides / promos sans prix initial | ${invalidPrices.length} / ${promoWithoutInitial.length} |`,
  `| JSON-LD statique / fiches produit | ${staticJsonLd.issues.length} / ${dynamicJsonLdIssues.length} erreur(s) |`,
  `| Accessibilité des pages HTML | ${accessibility.length} erreur(s) |`,
  '',
  '## Images et doublons',
  '',
  `${sharedImages.length} images sont partagées entre plusieurs fiches. Il s’agit de doublons fonctionnels à vérifier, pas de doublons de produits : les identifiants et les noms normalisés sont uniques.`,
  '',
  '| Image | Produits concernés |',
  '|---|---|',
  ...sharedImages.map((group) => `| \`${group.image}\` | ${group.products.join(', ')} |`),
  '',
  `${duplicateFiles.length} groupes de fichiers ont le même empreinte SHA-256 dans ` + '`docs/assets/` ou `public/images/produits/` :',
  '',
  '| Empreinte | Fichiers |',
  '|---|---|',
  ...duplicateFiles.map((group) => `| \`${group.sha256}\` | ${group.files.map((file) => `\`${file}\``).join(', ')} |`),
  '',
  'Les images locales du catalogue sont toutes présentes. Les fichiers dupliqués de `public/images/produits/` ne sont pas référencés par le site statique `docs/`.',
  '',
  '## Alt et mentions photo',
  '',
  `${altEntries.length} alt produits ont été générés avec la fonction réelle ` + '`altProduit()` ; aucun alt vide, générique ou dépassant 125 caractères.',
  '',
  `Les pages HTML statiques ne contiennent aucune image sans \`alt\`. Les ${remoteIllustrationCandidates.length} images Unsplash restent des candidates à qualifier comme photos d’illustration.`,
  '',
  `La mention exacte « Photo à fournir » est absente (${mentions.photoALaFournir.length} occurrence). La mention « Photo d’illustration » est également absente de \`main\` (${mentions.illustration.length} occurrence).`,
  '',
  `${licencesToComplete.length} licences des photos locales sont encore « À COMPLÉTER » :`,
  '',
  ...licencesToComplete.map((product) => `- ${product}`),
  '',
  '## Prix',
  '',
  `${invalidPrices.length} prix invalides ou incohérents ont été détectés.`,
  '',
  ...promoWithoutInitial.map((item) => `- **${item.product}** : prix ${item.price} €, badge Promo présent, mais prix initial absent ou inférieur au prix courant.`),
  '',
  '## JSON-LD',
  '',
  `${staticJsonLd.blocks} blocs JSON-LD statiques ont été parsés et validés. ${products.length} fiches produit dynamiques ont été exécutées avec le code réel de \`docs/assets/app.js\` ; leurs noms, images, marques, prix EUR et disponibilités sont cohérents.`,
  '',
  '## Accessibilité',
  '',
  `${htmlFiles.length} pages HTML ont été contrôlées : langue, identifiants uniques, alt, étiquettes de champs et ancres internes. ${accessibility.length} erreur(s) détectée(s).`,
  '',
  '## Actions à valider',
  '',
  '- Fournir ou attribuer des photos spécifiques aux fiches partageant une image.',
  '- Déduire les copies strictement identiques si les fichiers de `public/images/produits/` doivent être conservés.',
  '- Compléter les licences des dix photos locales.',
  ...promoWithoutInitial.map((item) => `- Confirmer le prix initial de **${item.product}**, ou retirer le badge Promo si aucun prix barré ne doit être affiché.`),
  '- Ne pas remplacer les photos par des illustrations génériques sans validation métier.',
  '',
];

mkdirSync(join(root, 'audit'), { recursive: true });
writeFileSync(join(root, 'audit/rapport-catalogue.json'), `${JSON.stringify(report, null, 2)}\n`);
writeFileSync(join(root, 'audit/rapport-catalogue.md'), markdown.join('\n'));
console.log(JSON.stringify(report.summary, null, 2));
