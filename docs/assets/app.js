const produits = window.DOMORAT_PRODUCTS ?? [];
const categories = window.DOMORAT_CATEGORIES ?? [];
const eur = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const clePanier = 'domorat_static_panier';

if (location.pathname.endsWith('/index.html')) {
  location.replace(location.pathname.replace(/index\.html$/, ''));
}

function echapper(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function attributsSrcset(image, sizes) {
  if (!image.startsWith('https://images.unsplash.com/')) return '';
  const srcset = [400, 800, 1200].map((largeur) => {
    const url = new URL(image);
    url.searchParams.set('w', String(largeur));
    url.searchParams.set('q', '80');
    url.searchParams.set('auto', 'format');
    return `${url.href} ${largeur}w`;
  }).join(', ');
  return `srcset="${echapper(srcset)}" sizes="${sizes}"`;
}

function altProduit(produit) {
  const specs = produit.specs ?? {};
  const detail = specs['Matière'] || specs['Matériau'] || specs['Revêtement'] || specs['Structure'] || specs['Usage'];
  const alt = detail ? `${produit.nom}, ${detail}` : produit.nom;
  return alt.length <= 125 ? alt : `${alt.slice(0, 124).trim()}…`;
}

function mediaProduit(produit, { sizes = '(max-width: 640px) 100vw, 50vw', eager = false } = {}) {
  if (produit.image) {
    const priorite = eager ? ' loading="eager" decoding="async" fetchpriority="high"' : ' loading="lazy" decoding="async"';
    return `<img src="${echapper(produit.image)}" ${attributsSrcset(produit.image, sizes)} alt="${echapper(altProduit(produit))}" width="800" height="800"${priorite}>`;
  }
  return `<div class="product-media-fallback" role="img" aria-label="${echapper(produit.nom)}"><p>${echapper(produit.description)}</p></div>`;
}

function lirePanier() {
  try {
    const valeur = JSON.parse(localStorage.getItem(clePanier));
    return Array.isArray(valeur) ? valeur : [];
  } catch {
    return [];
  }
}

let panier = lirePanier();

function sauverPanier() {
  localStorage.setItem(clePanier, JSON.stringify(panier));
  majCompteur();
  rendrePanier();
}

function produitParId(id) {
  return produits.find((produit) => produit.id === id);
}

function totalPanier() {
  return panier.reduce((total, ligne) => total + (produitParId(ligne.id)?.prix ?? 0) * ligne.quantite, 0);
}

function resumePanier() {
  const lignes = panier.map((ligne) => {
    const produit = produitParId(ligne.id);
    return produit ? `${ligne.quantite} × ${produit.nom} — ${eur.format(produit.prix * ligne.quantite)}` : '';
  }).filter(Boolean);
  return `${lignes.join('\n')}\nTotal : ${eur.format(totalPanier())}`;
}

function majCompteur() {
  const nombre = panier.reduce((total, ligne) => total + ligne.quantite, 0);
  $$('[data-cart-count]').forEach((element) => {
    element.textContent = nombre > 0 ? String(nombre) : '';
    element.hidden = nombre === 0;
  });
}

function rendrePanier() {
  const conteneur = $('#cart-lines');
  if (!conteneur) return;
  if (panier.length === 0) {
    conteneur.innerHTML = '<p class="muted">Votre panier est vide.</p>';
  } else {
    conteneur.innerHTML = panier.map((ligne) => {
      const produit = produitParId(ligne.id);
      if (!produit) return '';
      return `<div class="cart-line">
        <div><strong>${echapper(produit.nom)}</strong><span class="muted small">${eur.format(produit.prix)}</span></div>
        <div class="quantity">
          <button type="button" data-qty="${produit.id}" data-delta="-1" aria-label="Diminuer">−</button>
          <span>${ligne.quantite}</span>
          <button type="button" data-qty="${produit.id}" data-delta="1" aria-label="Augmenter">+</button>
        </div>
      </div>`;
    }).join('');
  }
  const total = $('#cart-total');
  if (total) total.innerHTML = `<p><strong>Total : ${eur.format(totalPanier())}</strong></p>`;
  const contact = $('#cart-contact');
  if (contact) contact.href = `commande.html?commande=${encodeURIComponent(resumePanier())}`;
}

// Envoie un événement GA4 si le snippet de mesure est chargé
function trackEvent(nom, params = {}) {
  if (typeof gtag === 'function') gtag('event', nom, params);
}

function ajouterPanier(id) {
  const ligne = panier.find((item) => item.id === id);
  if (ligne) ligne.quantite += 1;
  else panier.push({ id, quantite: 1 });
  sauverPanier();
  notifier('Produit ajouté au panier.');
  ouvrirPanier();
  const produit = produitParId(id);
  trackEvent('add_to_cart', {
    currency: 'EUR',
    value: produit?.prix ?? 0,
    items: [{ item_id: id, item_name: produit?.nom ?? id, price: produit?.prix ?? 0, quantity: 1 }],
  });
}

function changerQuantite(id, delta) {
  const ligne = panier.find((item) => item.id === id);
  if (!ligne) return;
  ligne.quantite += delta;
  if (ligne.quantite <= 0) panier = panier.filter((item) => item.id !== id);
  sauverPanier();
}

function ouvrirPanier() {
  const dialogue = $('#cart-dialog');
  if (!dialogue) return;
  if (typeof dialogue.showModal === 'function') dialogue.showModal();
  else dialogue.setAttribute('open', '');
}

function fermerPanier() {
  const dialogue = $('#cart-dialog');
  if (!dialogue) return;
  if (typeof dialogue.close === 'function') dialogue.close();
  else dialogue.removeAttribute('open');
}

let minuteurToast;
function notifier(texte) {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = texte;
  toast.classList.add('visible');
  clearTimeout(minuteurToast);
  minuteurToast = setTimeout(() => toast.classList.remove('visible'), 3000);
}

function injecterStructure() {
  const page = location.pathname.split('/').pop() || './';
  const header = $('#site-header');
  if (header) {
    header.innerHTML = `<header class="site-header">
      <div class="container header-inner">
        <a class="brand" href="./"><img src="assets/logo.svg" alt="">Domorat</a>
        <button class="menu-toggle" type="button" data-menu-toggle aria-label="Ouvrir le menu">Menu</button>
        <nav class="main-nav" id="main-nav" aria-label="Navigation principale">
          ${[['./', 'Accueil'], ['produits.html', 'Catalogue'], ['a-propos.html', 'À propos'], ['faq.html', 'FAQ'], ['contact.html', 'Contact']]
            .map(([href, label]) => `<a href="${href}" class="${page === href ? 'active' : ''}">${label}</a>`).join('')}
        </nav>
        <div class="header-actions">
          <button class="button small cart-button" type="button" data-open-cart>Panier <span class="cart-count" data-cart-count hidden></span></button>
        </div>
      </div>
    </header>`;
  }

  const footer = $('#site-footer');
  if (footer) {
    footer.innerHTML = `<footer class="site-footer">
      <div class="container footer-grid">
        <div><a class="brand" href="./"><img src="assets/logo.svg" alt="">Domorat</a><p>Maison, high-tech et bricolage.</p></div>
        <div><h3>Boutique</h3><ul><li><a href="produits.html">Catalogue</a></li><li><a href="./#categories">Catégories</a></li></ul></div>
        <div><h3>Aide</h3><ul><li><a href="faq.html">FAQ</a></li><li><a href="livraison.html">Livraison</a></li><li><a href="retours.html">Retours</a></li><li><a href="contact.html">Contact</a></li></ul></div>
        <div><h3>Informations</h3><ul><li><a href="a-propos.html">À propos</a></li><li><a href="cgv.html">CGV</a></li><li><a href="confidentialite.html">Confidentialité</a></li><li><a href="mentions-legales.html">Mentions légales</a></li></ul></div>
        <div><h3>Contact</h3><ul><li><a href="tel:+33757754048">Appel : 07 57 75 40 48</a></li><li><a href="sms:+33757754048">SMS : 07 57 75 40 48</a></li><li><a href="mailto:support@domorat.com">support@domorat.com</a></li></ul></div>
      </div>
      <div class="container footer-bottom">© <span data-year></span> Domorat — Tous droits réservés.</div>
    </footer>`;
  }

  if (!$('#cart-dialog')) {
    document.body.insertAdjacentHTML('beforeend', `<dialog id="cart-dialog" class="cart-dialog">
      <div class="cart-content">
        <div class="cart-header"><h2>Votre panier</h2><button class="icon-button" type="button" data-close-cart aria-label="Fermer">×</button></div>
        <div id="cart-lines" class="cart-lines"></div>
        <div id="cart-total"></div>
        <p class="notice">Votre demande de commande sera envoyée par e-mail. Règlement par virement bancaire après émission de votre facture.</p>
        <a id="cart-contact" class="button" href="commande.html">Valider ma commande</a>
        <button class="button secondary" type="button" data-close-cart>Continuer mes achats</button>
        <p class="muted small">Besoin d’aide ? <a href="https://chatpage.app/?widget_id=yntai2y1zea4g1qxxzpf" target="_blank" rel="noopener noreferrer">Ouvrir le chat Chatway</a></p>
      </div>
    </dialog><div id="toast" class="toast" role="status"></div>`);
  }

  $$('[data-year]').forEach((element) => { element.textContent = String(new Date().getFullYear()); });
  const recherche = $('#header-search');
  if (recherche) {
    recherche.addEventListener('submit', (event) => {
      event.preventDefault();
      const valeur = $('#header-search-input')?.value.trim() ?? '';
      location.href = `produits.html?q=${encodeURIComponent(valeur)}`;
    });
  }
  $('[data-menu-toggle]')?.addEventListener('click', () => $('#main-nav')?.classList.toggle('open'));
}

function afficherPrix(produit, classe = 'price') {
  const ancien = produit.prix_initial && produit.prix_initial > produit.prix
    ? `<s class="price-old">${eur.format(produit.prix_initial)}</s> ` : '';
  const badge = produit.promo ? '<span class="badge-promo">Promo</span> ' : '';
  return `<p class="${classe}">${badge}${ancien}${eur.format(produit.prix)}</p>`;
}

function carteProduit(produit) {
  return `<article class="product-card">
    <a class="product-card-media" href="produit.html?id=${encodeURIComponent(produit.id)}">${mediaProduit(produit, { sizes: '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw' })}</a>
    <div class="product-card-body">
      <h3><a href="produit.html?id=${encodeURIComponent(produit.id)}">${echapper(produit.nom)}</a></h3>
      ${afficherPrix(produit)}
      <button class="button small" type="button" data-add="${produit.id}" aria-label="Ajouter au panier : ${echapper(produit.nom)}">Ajouter au panier</button>
    </div>
  </article>`;
}

function initialiserAccueil() {
  const grilleCategories = $('#category-grid');
  if (grilleCategories) {
    grilleCategories.innerHTML = categories.map((categorie) => {
      const compte = produits.filter((produit) => produit.categorie === categorie.valeur).length;
      return `<a class="category-card" href="produits.html?categorie=${encodeURIComponent(categorie.valeur)}" aria-label="Explorer la catégorie ${echapper(categorie.label)}" title="${echapper(categorie.label)}">
      <img class="category-image" src="${echapper(categorie.image)}" ${attributsSrcset(categorie.image, '(max-width: 480px) 50vw, (max-width: 900px) 33vw, 25vw')} alt="" width="400" height="400" loading="lazy" decoding="async">
      <span class="category-body">
        <span class="category-title">${echapper(categorie.label)}</span>
        <span class="category-count">${compte} produit${compte > 1 ? 's' : ''}</span>
      </span>
    </a>`;
    }).join('');
  }
  const produitsVedettes = $('#featured-products');
  if (produitsVedettes) produitsVedettes.innerHTML = produits.slice(0, 8).map(carteProduit).join('');
}

function initialiserCatalogue() {
  const grille = $('#catalog-grid');
  if (!grille) return;
  const recherche = $('#catalog-search');
  const categorie = $('#catalog-category');
  const marque = $('#catalog-brand');
  const tri = $('#catalog-sort');
  const compteur = $('#catalog-count');
  const params = new URLSearchParams(location.search);
  recherche.value = params.get('q') ?? '';
  categorie.innerHTML = '<option value="">Toutes les catégories</option>' + categories.map((item) => `<option value="${item.valeur}">${echapper(item.label)}</option>`).join('');
  categorie.value = params.get('categorie') ?? '';
  const marques = [...new Set(produits.map((produit) => produit.marque))].sort((a, b) => a.localeCompare(b, 'fr'));
  marque.innerHTML = '<option value="">Toutes les marques</option>' + marques.map((item) => `<option value="${echapper(item)}">${echapper(item)}</option>`).join('');
  marque.value = params.get('marque') ?? '';

  function filtrer() {
    const terme = recherche.value.trim().toLocaleLowerCase('fr');
    let resultat = produits.filter((produit) => {
      const correspondTerme = !terme || `${produit.nom} ${produit.description} ${produit.marque}`.toLocaleLowerCase('fr').includes(terme);
      return correspondTerme && (!categorie.value || produit.categorie === categorie.value) && (!marque.value || produit.marque === marque.value);
    });
    if (tri.value === 'prix-asc') resultat = [...resultat].sort((a, b) => a.prix - b.prix);
    if (tri.value === 'prix-desc') resultat = [...resultat].sort((a, b) => b.prix - a.prix);
    if (tri.value === 'nom') resultat = [...resultat].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
    compteur.textContent = `${resultat.length} produit(s) trouvé(s)`;
    grille.innerHTML = resultat.length ? resultat.map(carteProduit).join('') : '<p class="muted">Aucun produit ne correspond à votre recherche.</p>';
    const paramsMaj = new URLSearchParams();
    if (recherche.value) paramsMaj.set('q', recherche.value);
    if (categorie.value) paramsMaj.set('categorie', categorie.value);
    if (marque.value) paramsMaj.set('marque', marque.value);
    try { history.replaceState(null, '', `${location.pathname}${paramsMaj.size ? `?${paramsMaj}` : ''}`); } catch {}
  }

  $('#catalog-filters').addEventListener('submit', (event) => event.preventDefault());
  $('#catalog-filters').addEventListener('reset', () => setTimeout(filtrer, 0));
  [recherche, categorie, marque, tri].forEach((element) => {
    element.addEventListener('input', filtrer);
    element.addEventListener('change', filtrer);
  });
  filtrer();
}

function initialiserProduit() {
  const conteneur = $('#product-detail');
  if (!conteneur) return;
  const id = new URLSearchParams(location.search).get('id');
  const produit = produitParId(id);
  if (!produit) {
    conteneur.innerHTML = '<p class="notice">Produit introuvable. <a href="produits.html">Retour au catalogue</a>.</p>';
    return;
  }
  const canonicalUrl = `https://www.domorat.com/produit.html?id=${encodeURIComponent(id)}`;
  const description = produit.description.length > 155
    ? `${produit.description.slice(0, 152).trim()}…`
    : produit.description;
  const imageUrl = produit.image ? new URL(produit.image, 'https://www.domorat.com/').href : null;
  document.title = `${produit.nom} — Domorat`;
  const metaDescription = $('meta[name="description"]');
  if (metaDescription) metaDescription.content = description;
  const canonical = $('link[rel="canonical"]');
  if (canonical) canonical.href = canonicalUrl;
  const productSchema = $('#product-schema');
  if (productSchema) {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: produit.nom,
      description: produit.description,
      url: canonicalUrl,
      brand: {
        '@type': 'Brand',
        name: produit.marque
      },
      sku: produit.id,
      category: produit.categorie,
      offers: {
        '@type': 'Offer',
        url: canonicalUrl,
        priceCurrency: 'EUR',
        price: produit.prix.toFixed(2),
        availability: produit.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: {
          '@type': 'Organization',
          '@id': 'https://www.domorat.com/#organization'
        }
      }
    };
    if (imageUrl) {
      schema.image = [{
        '@type': 'ImageObject',
        contentUrl: imageUrl,
        name: `${produit.nom} — vue principale`
      }];
    }
    productSchema.textContent = JSON.stringify(schema);
  }
  const nom = $('#product-name');
  if (nom) nom.textContent = produit.nom;
  const specs = Object.entries(produit.specs ?? {}).map(([cle, valeur]) => `<tr><th>${echapper(cle)}</th><td>${echapper(valeur)}</td></tr>`).join('');
  const avantages = (produit.avantages ?? []).map((item) => `<li>${echapper(item)}</li>`).join('');
  const bonASavoir = (produit.bon_a_savoir ?? []).map((item) => `<li>${echapper(item)}</li>`).join('');
  const entretien = (produit.entretien ?? []).map((item) => `<li>${echapper(item)}</li>`).join('');
  const faq = (produit.faq ?? []).map((item) => `<details><summary>${echapper(item.question)}</summary><p>${echapper(item.reponse)}</p></details>`).join('');
  conteneur.innerHTML = `<div class="product-detail">
    ${mediaProduit(produit, { eager: true })}
    <div>
      <p class="muted">${echapper(produit.marque)}</p>
      <h1>${echapper(produit.nom)}</h1>
      ${afficherPrix(produit, 'price-large')}
      <p class="${produit.stock > 0 ? 'muted' : ''}">${produit.stock > 0 ? `En stock (${produit.stock} disponibles)` : 'Rupture de stock'}</p>
      <p>${echapper(produit.description)}</p>
      ${specs ? `<table class="specs"><tbody>${specs}</tbody></table>` : ''}
      <p><button class="button" type="button" data-add="${produit.id}" ${produit.stock <= 0 ? 'disabled' : ''}>Ajouter au panier</button></p>
      ${avantages ? `<section><h2>Pourquoi choisir ce modèle ?</h2><ul>${avantages}</ul></section>` : ''}
      ${bonASavoir ? `<section><h2>Bon à savoir</h2><ul>${bonASavoir}</ul></section>` : ''}
      ${entretien ? `<section><h2>Entretien et sécurité</h2><ul>${entretien}</ul></section>` : ''}
      ${faq ? `<section><h2>Questions fréquentes</h2>${faq}</section>` : ''}
    </div>
  </div>`;
}

function initialiserContact() {
  const formulaire = $('#contact-form');
  if (!formulaire) return;
  const commande = new URLSearchParams(location.search).get('commande');
  if (commande) {
    $('#contact-message').value = `Bonjour,\n\nJe souhaite passer la commande suivante :\n${commande}\n\n`;
    $('#contact-phone').required = true;
    $('#contact-address').required = true;
  }
  const feedback = $('#contact-feedback');
  const bouton = $('button[type="submit"]', formulaire);
  formulaire.addEventListener('submit', async (event) => {
    event.preventDefault();
    const nom = $('#contact-name').value.trim();
    const email = $('#contact-email').value.trim();
    const telephone = $('#contact-phone').value.trim();
    const adresse = $('#contact-address').value.trim();
    const paiement = $('#contact-payment').value;
    const message = $('#contact-message').value.trim();
    const endpoint = window.DOMORAT_FORMSPREE_ENDPOINT;
    const sujet = commande ? `Commande Domorat de ${nom}` : `Demande Domorat de ${nom}`;
    trackEvent('order_request', { currency: 'EUR', value: totalPanier() });
    if (!endpoint) {
      const details = [`Nom : ${nom}`, `E-mail : ${email}`];
      if (telephone) details.push(`Téléphone : ${telephone}`);
      if (adresse) details.push(`Adresse de livraison : ${adresse}`);
      if (paiement) details.push(`Mode de paiement : ${paiement}`);
      const corps = `${details.join('\n')}\n\n${message}`;
      location.href = `mailto:support@domorat.com?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`;
      return;
    }
    bouton.disabled = true;
    if (feedback) {
      feedback.className = 'muted small';
      feedback.textContent = 'Envoi en cours…';
    }
    try {
      const reponse = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom, email, telephone, adresse_livraison: adresse, mode_paiement: paiement, message, _subject: sujet }),
      });
      if (!reponse.ok) throw new Error('Envoi impossible');
      if (feedback) {
        feedback.className = 'small success';
        feedback.textContent = commande
          ? 'Votre commande a bien été envoyée. Un e-mail avec votre facture et le récapitulatif de votre commande vous est envoyé immédiatement.'
          : 'Votre demande a bien été envoyée. Nous vous répondrons par e-mail.';
      }
      formulaire.reset();
    } catch {
      if (feedback) {
        feedback.className = 'small error';
        feedback.textContent = 'Envoi impossible. Vous pouvez aussi écrire à support@domorat.com.';
      }
    } finally {
      bouton.disabled = false;
    }
  });
}

function initialiserCarrouselAvis() {
  const carrousels = $$('[data-carrousel-avis]');
  carrousels.forEach((carrousel) => {
    const piste = $('[data-carrousel-track]', carrousel);
    const precedent = $('[data-avis-prev]', carrousel);
    const suivant = $('[data-avis-next]', carrousel);
    const pause = $('[data-avis-pause]', carrousel);
    const conteneurPoints = $('[data-avis-dots]', carrousel);
    if (!piste || !precedent || !suivant || !pause || !conteneurPoints) return;
    const vues = $$('.avis-card', piste);
    if (vues.length < 2) return;

    const reduitMouvement = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let index = 0;
    let minuteur = null;
    let enPause = reduitMouvement;

    if (reduitMouvement) pause.hidden = true;

    const points = vues.map((_, i) => {
      const point = document.createElement('button');
      point.type = 'button';
      point.className = 'carrousel-dot';
      point.setAttribute('aria-label', `Aller à l’avis ${i + 1}`);
      point.addEventListener('click', () => allerÀ(i));
      conteneurPoints.appendChild(point);
      return point;
    });

    function majIndex(nouvelIndex) {
      index = (nouvelIndex + vues.length) % vues.length;
      points.forEach((point, i) => point.setAttribute('aria-current', i === index ? 'true' : 'false'));
    }

    function allerÀ(nouvelIndex) {
      index = (nouvelIndex + vues.length) % vues.length;
      piste.scrollTo({ left: vues[index].offsetLeft, behavior: reduitMouvement ? 'auto' : 'smooth' });
      majIndex(index);
    }

    function arreter() {
      if (minuteur) clearInterval(minuteur);
      minuteur = null;
    }

    function demarrer() {
      arreter();
      if (enPause || reduitMouvement) return;
      minuteur = setInterval(() => allerÀ(index + 1), 6000);
    }

    precedent.addEventListener('click', () => { allerÀ(index - 1); demarrer(); });
    suivant.addEventListener('click', () => { allerÀ(index + 1); demarrer(); });
    pause.addEventListener('click', () => {
      enPause = !enPause;
      pause.setAttribute('aria-pressed', String(enPause));
      pause.textContent = enPause ? 'Reprendre' : 'Pause';
      if (enPause) arreter(); else demarrer();
    });

    piste.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); allerÀ(index - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); allerÀ(index + 1); }
      if (event.key === 'Home') { event.preventDefault(); allerÀ(0); }
      if (event.key === 'End') { event.preventDefault(); allerÀ(vues.length - 1); }
    });
    piste.addEventListener('mouseenter', arreter);
    piste.addEventListener('mouseleave', demarrer);
    piste.addEventListener('focusin', arreter);
    piste.addEventListener('focusout', demarrer);

    let glisser = false;
    let departX = 0;
    let departDefilement = 0;
    piste.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse') return;
      glisser = true;
      departX = event.clientX;
      departDefilement = piste.scrollLeft;
      piste.setPointerCapture(event.pointerId);
      arreter();
    });
    piste.addEventListener('pointermove', (event) => {
      if (!glisser) return;
      piste.scrollLeft = departDefilement - (event.clientX - departX);
    });
    const finirGlisser = () => { glisser = false; demarrer(); };
    piste.addEventListener('pointerup', finirGlisser);
    piste.addEventListener('pointercancel', finirGlisser);

    piste.addEventListener('scroll', () => {
      const proche = vues.reduce((meilleur, vue, i) => {
        const distance = Math.abs(vue.offsetLeft - piste.scrollLeft);
        return distance < meilleur.distance ? { index: i, distance } : meilleur;
      }, { index: 0, distance: Infinity });
      majIndex(proche.index);
    }, { passive: true });

    majIndex(0);
    demarrer();
  });
}

document.addEventListener('click', (event) => {
  const ajout = event.target.closest('[data-add]');
  if (ajout) ajouterPanier(ajout.dataset.add);
  const quantite = event.target.closest('[data-qty]');
  if (quantite) changerQuantite(quantite.dataset.qty, Number(quantite.dataset.delta));
  if (event.target.closest('[data-open-cart]')) ouvrirPanier();
  if (event.target.closest('[data-close-cart]')) fermerPanier();
  if (event.target.closest('#cart-contact') && panier.length > 0) {
    trackEvent('begin_checkout', { currency: 'EUR', value: totalPanier() });
  }
});

document.addEventListener('error', (event) => {
  if (event.target instanceof HTMLImageElement && !event.target.dataset.fallback) {
    event.target.dataset.fallback = 'true';
    if (event.target.classList.contains('category-image')) {
      // Tuile catégorie : fond neutre + libellé, jamais d'icône cassée
      event.target.style.display = 'none';
      return;
    }
    event.target.src = 'https://placehold.co/600x450/e2e8f0/64748b?text=Image+indisponible';
  }
}, true);

// Bandeau de consentement cookies (RGPD) : stockage analytics refusé tant que l'utilisateur n'a pas choisi
function initialiserConsentement() {
  if (localStorage.getItem('domorat_consentement')) return;
  const banner = document.createElement('div');
  banner.className = 'cookie-banner';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-label', 'Consentement cookies');
  banner.innerHTML = `<p>Nous utilisons des cookies pour mesurer l'audience de votre visite. <a href="confidentialite.html">En savoir plus</a></p>
    <div><button type="button" class="button small" data-consent="accepted">Accepter</button>
    <button type="button" class="button small secondary" data-consent="rejected">Refuser</button></div>`;
  document.body.appendChild(banner);
  banner.addEventListener('click', (event) => {
    const choix = event.target.closest('[data-consent]')?.dataset.consent;
    if (!choix) return;
    localStorage.setItem('domorat_consentement', choix);
    if (choix === 'accepted' && typeof gtag === 'function') {
      gtag('consent', 'update', { analytics_storage: 'granted', ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' });
    }
    banner.remove();
  });
}

injecterStructure();
majCompteur();
rendrePanier();
initialiserAccueil();
initialiserCatalogue();
initialiserProduit();
initialiserContact();
initialiserCarrouselAvis();
initialiserConsentement();
