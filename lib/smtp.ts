import { connect, type TLSSocket } from 'node:tls';

type MessageSmtp = {
  to: string;
  subject: string;
  html: string;
};

type AttenteReponse = {
  resolve: (reponse: string) => void;
  reject: (erreur: Error) => void;
};

class ConnexionSmtp {
  private buffer = '';
  private attentes: AttenteReponse[] = [];
  private erreur: Error | null = null;

  constructor(private socket: TLSSocket) {
    socket.setEncoding('utf8');
    socket.on('data', (chunk: string) => {
      this.buffer += chunk;
      this.traiter();
    });
    socket.on('error', (erreur) => this.echouer(erreur));
    socket.on('timeout', () => this.echouer(new Error('Délai SMTP dépassé.')));
  }

  lecture(): Promise<string> {
    if (this.erreur) return Promise.reject(this.erreur);
    return new Promise((resolve, reject) => {
      this.attentes.push({ resolve, reject });
      this.traiter();
    });
  }

  private traiter() {
    while (this.attentes.length > 0) {
      const correspondance = this.buffer.match(/(?:^|\r\n)\d{3} [^\r\n]*\r\n/);
      if (!correspondance || correspondance.index === undefined) return;
      const fin = correspondance.index + correspondance[0].length;
      const reponse = this.buffer.slice(0, fin);
      this.buffer = this.buffer.slice(fin);
      this.attentes.shift()?.resolve(reponse);
    }
  }

  private echouer(erreur: Error) {
    this.erreur = erreur;
    for (const attente of this.attentes) attente.reject(erreur);
    this.attentes = [];
  }
}

async function commande(
  socket: TLSSocket,
  connexion: ConnexionSmtp,
  texte: string,
  codes: string[],
) {
  const reponse = connexion.lecture();
  socket.write(`${texte}\r\n`);
  const recu = await reponse;
  const code = recu.slice(0, 3);
  if (!codes.includes(code)) throw new Error(`Erreur SMTP ${code}.`);
}

function adresse(value: string) {
  const correspondance = value.match(/<([^>]+)>/);
  return (correspondance?.[1] ?? value).trim();
}

function headerEncode(value: string) {
  return `=?UTF-8?B?${Buffer.from(value, 'utf8').toString('base64')}?=`;
}

export async function envoyerViaGmail({ to, subject, html }: MessageSmtp) {
  const utilisateur = process.env.GMAIL_USER?.trim();
  const motDePasse = process.env.GMAIL_APP_PASSWORD;
  if (!utilisateur || !motDePasse) throw new Error('Gmail non configuré.');

  const hote = process.env.GMAIL_SMTP_HOST ?? 'smtp.gmail.com';
  const port = Number(process.env.GMAIL_SMTP_PORT ?? '465');
  const expediteur = process.env.MAIL_FROM ?? `Domorat <${utilisateur}>`;
  const corpsEncode = Buffer.from(html, 'utf8').toString('base64').match(/.{1,76}/g)?.join('\r\n') ?? '';
  const message = [
    `From: ${expediteur}`,
    `To: ${to}`,
    `Subject: ${headerEncode(subject)}`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    corpsEncode,
  ].join('\r\n').replace(/\r\n\./g, '\r\n..');

  const socket = connect({ host: hote, port, servername: hote });
  socket.setTimeout(15000);
  const connexion = new ConnexionSmtp(socket);

  try {
    const accueil = await connexion.lecture();
    if (!accueil.startsWith('220')) throw new Error('Réponse SMTP inattendue.');
    await commande(socket, connexion, 'EHLO localhost', ['250']);
    await commande(socket, connexion, 'AUTH LOGIN', ['334']);
    await commande(socket, connexion, Buffer.from(utilisateur, 'utf8').toString('base64'), ['334']);
    await commande(socket, connexion, Buffer.from(motDePasse, 'utf8').toString('base64'), ['235']);
    await commande(socket, connexion, `MAIL FROM:<${adresse(expediteur)}>`, ['250']);
    await commande(socket, connexion, `RCPT TO:<${adresse(to)}>`, ['250', '251']);
    await commande(socket, connexion, 'DATA', ['354']);
    await commande(socket, connexion, `${message}\r\n.`, ['250']);
    await commande(socket, connexion, 'QUIT', ['221']);
  } finally {
    socket.destroy();
  }
}
