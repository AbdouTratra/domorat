// Outil d’audit : détecte les doublons potentiels sur une page de catégorie.
// Usage : coller dans la console du navigateur ou inclure avec une balise script.

function normaliserNomAudit(texte) {
  return texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function cleImageAudit(src) {
  return src.split('?')[0].split('/').pop();
}

function auditerDoublons() {
  const cartes = [...document.querySelectorAll('article.product-card')];
  const groupes = new Map();

  cartes.forEach((carte, index) => {
    const lien = carte.querySelector('h3 a');
    const image = carte.querySelector('img')?.getAttribute('src') || '';
    const ref = carte.dataset.ref || new URL(lien.href).searchParams.get('id') || '';
    const entree = {
      position: index + 1,
      ref,
      nom: lien.textContent.trim(),
      image: cleImageAudit(image),
    };

    const criteres = [
      ['ref', ref],
      ['nom', normaliserNomAudit(entree.nom)],
      ['image', entree.image],
    ];

    criteres.forEach(([type, valeur]) => {
      if (!valeur) return;
      const cle = `${type}:${valeur}`;
      if (!groupes.has(cle)) groupes.set(cle, []);
      groupes.get(cle).push(entree);
    });
  });

  groupes.forEach((elements, cle) => {
    if (elements.length > 1) {
      console.warn(`Doublon potentiel : ${cle}`, elements);
    }
  });
}

auditerDoublons();
