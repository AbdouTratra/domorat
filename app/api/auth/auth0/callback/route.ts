import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { creerSession } from '@/lib/auth';
import { configurationAuth0, urlCallback } from '@/lib/auth0';
import { prisma } from '@/lib/prisma';
import { destinationAutorise } from '@/lib/redirections';

const cookiesTemporaires = [
  'domorat_auth0_etat',
  'domorat_auth0_nonce',
  'domorat_auth0_verifier',
  'domorat_auth0_destination',
];

export async function GET(req: Request) {
  const configuration = configurationAuth0();
  const url = new URL(req.url);
  const store = await cookies();
  const erreur = () => NextResponse.redirect(new URL('/connexion?erreur=auth0', req.url));
  if (!configuration) return erreur();

  const code = url.searchParams.get('code');
  const etat = url.searchParams.get('state');
  const etatAttendu = store.get('domorat_auth0_etat')?.value;
  const verifier = store.get('domorat_auth0_verifier')?.value;
  const nonceAttendu = store.get('domorat_auth0_nonce')?.value;
  const destination = store.get('domorat_auth0_destination')?.value ?? '/compte';
  if (!code || !etat || !etatAttendu || etat !== etatAttendu || !verifier || !nonceAttendu) return erreur();

  try {
    const reponse = await fetch(`https://${configuration.domain}/oauth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        grant_type: 'authorization_code',
        client_id: configuration.clientId,
        client_secret: configuration.clientSecret,
        code,
        redirect_uri: urlCallback(configuration),
        code_verifier: verifier,
      }),
    });
    if (!reponse.ok) return erreur();
    const donnees = await reponse.json() as { id_token?: string };
    if (!donnees.id_token) return erreur();

    const { payload } = await jwtVerify(
      donnees.id_token,
      createRemoteJWKSet(new URL(`https://${configuration.domain}/.well-known/jwks.json`)),
      {
        issuer: `https://${configuration.domain}/`,
        audience: configuration.clientId,
      },
    );
    if (payload.nonce !== nonceAttendu || payload.email_verified !== true || typeof payload.email !== 'string') {
      return erreur();
    }

    const email = payload.email.trim().toLowerCase();
    const nom = typeof payload.name === 'string' && payload.name.trim()
      ? payload.name.trim()
      : email.split('@')[0];
    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          nom,
          email,
          password: await bcrypt.hash(randomBytes(32).toString('hex'), 10),
        },
      });
    }

    await creerSession(user.id);
    for (const nomCookie of cookiesTemporaires) store.delete(nomCookie);
    return NextResponse.redirect(new URL(destinationAutorise(destination, user.role), req.url));
  } catch {
    return erreur();
  }
}
