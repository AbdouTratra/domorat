(() => {
  const formulaire = document.querySelector('#order-form');
  if (!formulaire) return;

  const params = new URLSearchParams(location.search);
  const resume = params.get('commande') || '';
  const produit = params.get('produit') || '';
  const quantite = params.get('quantite') || '';
  const champResume = document.querySelector('#order-resume');
  const blocResume = document.querySelector('#commande-resume');
  const champProduit = document.querySelector('#order-product-ref');
  const champQuantite = document.querySelector('#order-quantity');
  const feedback = document.querySelector('#order-feedback');
  const bouton = formulaire.querySelector('button[type="submit"]');
  const confirmationChamp = formulaire.elements.email_confirm;

  if (resume) {
    champResume.value = resume;
    blocResume.hidden = false;
    blocResume.textContent = resume;
  }
  if (produit) champProduit.value = produit;
  if (quantite) champQuantite.value = quantite;

  confirmationChamp.addEventListener('input', () => confirmationChamp.removeAttribute('aria-invalid'));

  formulaire.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = formulaire.elements.email.value.trim();
    const confirmation = confirmationChamp.value.trim();
    if (email !== confirmation) {
      feedback.className = 'small error';
      feedback.textContent = 'Les deux adresses e-mail ne correspondent pas.';
      confirmationChamp.setAttribute('aria-invalid', 'true');
      confirmationChamp.focus();
      return;
    }
    confirmationChamp.removeAttribute('aria-invalid');

    const donnees = Object.fromEntries(new FormData(formulaire).entries());
    const endpoint = window.DOMORAT_FORMSPREE_ENDPOINT;
    const sujet = `Commande Domorat de ${donnees.nom}`;

    if (!endpoint) {
      const corps = Object.entries(donnees).map(([cle, valeur]) => `${cle} : ${valeur}`).join('\n');
      location.href = `mailto:support@domorat.com?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`;
      return;
    }

    bouton.disabled = true;
    feedback.className = 'muted small';
    feedback.textContent = 'Envoi en cours…';

    try {
      const reponse = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...donnees, _subject: sujet }),
      });
      if (!reponse.ok) throw new Error('Envoi impossible');
      feedback.className = 'small success';
      feedback.textContent = 'Votre commande a bien été envoyée. Nous vous enverrons la facture par e-mail avant le règlement par virement bancaire.';
      formulaire.reset();
      champResume.value = '';
      champProduit.value = 'PANIER';
      blocResume.hidden = true;
    } catch {
      feedback.className = 'small error';
      feedback.textContent = 'Envoi impossible. Vous pouvez aussi écrire à support@domorat.com.';
    } finally {
      bouton.disabled = false;
    }
  });
})();
