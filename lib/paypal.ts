// Client PayPal REST v2 (Checkout Orders) — sans SDK, via fetch.
// Variables d'environnement requises :
//   PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET
//   PAYPAL_API_BASE : https://api-m.sandbox.paypal.com (test) ou https://api-m.paypal.com (production)

const API_BASE = process.env.PAYPAL_API_BASE ?? 'https://api-m.sandbox.paypal.com';
const CLIENT_ID = process.env.PAYPAL_CLIENT_ID ?? '';
const CLIENT_SECRET = process.env.PAYPAL_CLIENT_SECRET ?? '';

/** Jeton OAuth2 (client_credentials), mis en cache jusqu'à expiration */
let jetonCache: { valeur: string; expireA: number } | null = null;

async function jetonAcces(): Promise<string> {
  if (jetonCache && Date.now() < jetonCache.expireA) return jetonCache.valeur;

  const identifiants = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64');
  const res = await fetch(`${API_BASE}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${identifiants}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) throw new Error(`Authentification PayPal impossible (${res.status})`);

  const data = (await res.json()) as { access_token: string; expires_in: number };
  jetonCache = {
    valeur: data.access_token,
    // Marge de sécurité de 60 s avant l'expiration réelle
    expireA: Date.now() + (data.expires_in - 60) * 1000,
  };
  return jetonCache.valeur;
}

/** Crée une commande PayPal et renvoie l'URL d'approbation pour le client */
export async function creerCommandePaypal(params: {
  montant: number;      // montant total en euros
  reference: string;    // référence de la commande Domorat
  orderId: string;      // id interne (transmis via custom_id)
  urlRetour: string;    // page de capture après approbation
  urlAnnulation: string;
}): Promise<{ id: string; urlApprobation: string }> {
  const jeton = await jetonAcces();

  const res = await fetch(`${API_BASE}/v2/checkout/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${jeton}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [
        {
          custom_id: params.orderId,
          description: `Commande Domorat ${params.reference}`,
          amount: { currency_code: 'EUR', value: params.montant.toFixed(2) },
        },
      ],
      // Le client est redirigé vers urlRetour (route de capture) après approbation
      application_context: {
        brand_name: 'Domorat',
        locale: 'fr-FR',
        user_action: 'PAY_NOW',
        return_url: params.urlRetour,
        cancel_url: params.urlAnnulation,
      },
    }),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Création de la commande PayPal impossible : ${detail}`);
  }

  const commande = (await res.json()) as {
    id: string;
    links: { rel: string; href: string }[];
  };
  const approbation = commande.links.find((l) => l.rel === 'approve');
  if (!approbation) throw new Error('Lien d\'approbation PayPal introuvable.');

  return { id: commande.id, urlApprobation: approbation.href };
}

/** Capture le paiement après approbation par le client. Renvoie true si COMPLETED. */
export async function capturerCommandePaypal(paypalOrderId: string): Promise<boolean> {
  const jeton = await jetonAcces();

  const res = await fetch(`${API_BASE}/v2/checkout/orders/${paypalOrderId}/capture`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${jeton}`,
      'Content-Type': 'application/json',
    },
  });
  if (!res.ok) return false;

  const data = (await res.json()) as { status: string };
  return data.status === 'COMPLETED';
}

/** Consulte le statut d'une commande PayPal (CREATED, APPROVED, COMPLETED, VOIDED…). */
export async function statutCommandePaypal(paypalOrderId: string): Promise<string | null> {
  try {
    const jeton = await jetonAcces();
    const res = await fetch(`${API_BASE}/v2/checkout/orders/${paypalOrderId}`, {
      headers: { Authorization: `Bearer ${jeton}` },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { status?: string };
    return data.status ?? null;
  } catch {
    return null;
  }
}
