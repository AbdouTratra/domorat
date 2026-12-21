// Envoi d'e-mails transactionnels via Resend (https://resend.com)
// Variables d'environnement :
//   RESEND_API_KEY  — clé API (si absente : e-mails journalisés mais non envoyés,
//                     le site continue de fonctionner en local / en démo)
//   MAIL_FROM       — expéditeur, ex. "Domorat <commandes@domorat.com>"
import { Resend } from 'resend';
import { PaymentMethod } from '@prisma/client';
import { coordonneesBancaires } from '@/lib/constants';
import { formatPrix, STATUTS_COMMANDE } from '@/lib/constants';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const expediteur = process.env.MAIL_FROM ?? 'Domorat <onboarding@resend.dev>';
const urlApp = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

type CommandeEmail = {
  id: string;
  reference: string;
  total: unknown; // Prisma.Decimal
  remiseMontant?: unknown;
  fraisStockage?: unknown;
  paymentMethod: PaymentMethod;
  status: string;
  items: { quantity: number; product: { nom: string }; prixUnitaire: unknown }[];
};

/** Envoie un e-mail ; ne casse jamais le flux de commande en cas d'échec. */
export async function envoyerEmail(to: string, sujet: string, html: string) {
  if (!resend) {
    console.log(`[email:desactive] RESEND_API_KEY absente — e-mail non envoyé à ${to} : ${sujet}`);
    return;
  }
  try {
    await resend.emails.send({ from: expediteur, to, subject: sujet, html });
  } catch (erreur) {
    console.error('[email:echec]', erreur);
  }
}

export async function envoyerRelance({
  to,
  reference,
  subject,
  message,
}: {
  to: string;
  reference: string;
  subject: string;
  message: string;
}) {
  const from = process.env.MAIL_FROM;
  if (!resend || !from) {
    throw new Error('RESEND_API_KEY et MAIL_FROM doivent être configurés.');
  }
  const result = await resend.emails.send({
    from,
    to,
    subject,
    text: `${message}\n\nRéférence de commande : ${reference}`,
  });
  if (result.error) {
    throw new Error('Resend a refusé l’envoi.');
  }
  return result.data;
}

function tableauArticles(cmd: CommandeEmail) {
  const lignes = cmd.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0">${i.quantity} × ${i.product.nom}</td>` +
        `<td style="padding:6px 0;text-align:right">${formatPrix(String(i.prixUnitaire))}</td></tr>`
    )
    .join('');
  const remise = cmd.remiseMontant
    ? `<tr><td>Réduction volume</td><td style="text-align:right">−${formatPrix(String(cmd.remiseMontant))}</td></tr>`
    : '';
  const stockage =
    cmd.fraisStockage && parseFloat(String(cmd.fraisStockage)) > 0
      ? `<tr><td>Stockage en entrepôt</td><td style="text-align:right">${formatPrix(String(cmd.fraisStockage))}</td></tr>`
      : '';
  return `<table style="width:100%;border-collapse:collapse;font-size:14px">${lignes}${remise}${stockage}
    <tr><td style="border-top:2px solid #0c4a6e;padding-top:8px;font-weight:bold">Total</td>
    <td style="border-top:2px solid #0c4a6e;padding-top:8px;text-align:right;font-weight:bold">${formatPrix(String(cmd.total))}</td></tr></table>`;
}

const entete = (titre: string) =>
  `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#1e293b">
     <p style="font-size:20px;font-weight:bold;color:#0c4a6e">Domorat</p>
     <h1 style="font-size:18px">${titre}</h1>`;

/** E-mail de facture (paiement par virement) — inclut les coordonnées bancaires. */
export async function emailFactureVirement(to: string, cmd: CommandeEmail) {
  const banque = coordonneesBancaires();
  const html = `${entete(`Votre facture ${cmd.reference}`)}
    <p>Bonjour,</p>
    <p>Votre commande <strong>${cmd.reference}</strong> est enregistrée (statut : ${(STATUTS_COMMANDE as Record<string, string>)[cmd.status] ?? cmd.status}).
       Réglez-la par virement bancaire quand vous le souhaitez : elle sera préparée et expédiée dès réception des fonds.</p>
    ${tableauArticles(cmd)}
    <div style="background:#f1f5f9;border-radius:8px;padding:12px;margin-top:16px;font-size:14px">
      <p style="font-weight:bold;margin:0 0 6px">Coordonnées bancaires pour le virement</p>
      <p style="margin:2px 0">Titulaire : ${banque.titulaire}</p>
      <p style="margin:2px 0">Banque : ${banque.banque}</p>
      <p style="margin:2px 0">IBAN : <span style="font-family:monospace">${banque.iban}</span></p>
      <p style="margin:2px 0">BIC : <span style="font-family:monospace">${banque.bic}</span></p>
      <p style="margin:8px 0 0">Référence à indiquer : <strong>${cmd.reference}</strong></p>
    </div>
    <p style="margin-top:16px">Retrouvez cette facture dans votre <a href="${urlApp}/compte/factures">espace client</a>.</p>
  </div>`;
  await envoyerEmail(to, `Votre facture Domorat ${cmd.reference}`, html);
}

/** E-mail de confirmation après paiement en ligne (Stripe ou PayPal). */
export async function emailPaiementConfirme(to: string, cmd: CommandeEmail) {
  const html = `${entete(`Paiement confirmé — commande ${cmd.reference}`)}
    <p>Bonjour,</p>
    <p>Nous avons bien reçu votre paiement pour la commande <strong>${cmd.reference}</strong>
       (${(STATUTS_COMMANDE as Record<string, string>)[cmd.status] ?? cmd.status}). Merci de votre confiance !</p>
    ${tableauArticles(cmd)}
    <p style="margin-top:16px">Suivez votre commande dans votre <a href="${urlApp}/compte/commandes">espace client</a>.</p>
  </div>`;
  await envoyerEmail(to, `Paiement confirmé — commande Domorat ${cmd.reference}`, html);
}
