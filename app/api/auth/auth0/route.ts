import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { configurationAuth0, urlCallback } from '@/lib/auth0';
import { destinationConnexion } from '@/lib/redirections';

const optionsCookie = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  maxAge: 600,
  path: '/',
};

export async function GET(req: Request) {
  const configuration = configurationAuth0();
  if (!configuration) return NextResponse.redirect(new URL('/connexion?erreur=auth0', req.url));

  const url = new URL(req.url);
  const etat = randomBytes(32).toString('base64url');
  const nonce = randomBytes(32).toString('base64url');
  const verifier = randomBytes(32).toString('base64url');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  const destination = destinationConnexion(url.searchParams.get('suivant') ?? undefined);
  const store = await cookies();
  store.set('domorat_auth0_etat', etat, optionsCookie);
  store.set('domorat_auth0_nonce', nonce, optionsCookie);
  store.set('domorat_auth0_verifier', verifier, optionsCookie);
  store.set('domorat_auth0_destination', destination, optionsCookie);

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: configuration.clientId,
    redirect_uri: urlCallback(configuration),
    scope: 'openid profile email',
    state: etat,
    nonce,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  });
  if (url.searchParams.get('screen_hint') === 'signup') params.set('screen_hint', 'signup');

  return NextResponse.redirect(`https://${configuration.domain}/authorize?${params.toString()}`);
}
