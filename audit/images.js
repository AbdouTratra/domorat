// Outil d’audit : signale les alt vides, génériques ou potentiellement incohérents.
// Signale aussi une même image utilisée pour plusieurs fiches différentes.

function normaliserNomAudit(texte) {
  return texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function auditerImages() {
  const images = [...document.querySelectorAll('article.product-card img')];
  const altGenerique = /^(photo|image|produit|placeholder)$/i;

  images.forEach((img, index) => {
    const carte = img.closest('article.product-card');
    const titre = carte.querySelector('h3')?.textContent.trim() || '';
    const alt = img.alt.trim();
    const src = img.getAttribute('src') || '';
    const motsTitre = normaliserNomAudit(titre).split(' ');
    let probleme = '';

    if (!alt) probleme = 'alt vide';
    else if (altGenerique.test(alt)) probleme = 'alt générique';
    else if (!normaliserNomAudit(alt).split(' ').some((mot) => mot.length > 3 && motsTitre.includes(mot))) {
      probleme = 'alt potentiellement incohérent avec le titre';
    }

    if (probleme) {
      console.warn(`Carte ${index + 1} : ${probleme}`, { titre, alt, src });
    }
  });

  const parImage = new Map();

  images.forEach((img) => {
    const src = img.getAttribute('src') || '';
    const titre = img.closest('article.product-card')
      .querySelector('h3')?.textContent.trim() || '';

    if (!parImage.has(src)) parImage.set(src, []);
    parImage.get(src).push(titre);
  });

  parImage.forEach((titres, src) => {
    if (titres.length > 1) {
      console.warn(`Image partagée entre ${titres.length} fiches : ${src}`, titres);
    }
  });
}

auditerImages();
