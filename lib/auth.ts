// Authentification simple par session JWT (cookie httpOnly)
// Pour la production, envisagez NextAuth/Auth.js avec providers OAuth.
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

const COOKIE_NAME = 'domorat_session';
function getSecret() {
  const value = process.env.AUTH_SECRET;
  if (!value) {
    throw new Error('AUTH_SECRET doit être défini');
  }
  return new TextEncoder().encode(value);
}

/** Crée la session (cookie signé) après connexion ou inscription */
export async function creerSession(userId: string) {
  const token = await new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('30d')
    .sign(getSecret());
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 30,
    path: '/',
  });
}

/** Supprime la session (déconnexion) */
export async function supprimerSession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

/** Renvoie l'utilisateur connecté, ou null */
export async function utilisateurCourant() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const secret = getSecret();
  try {
    const { payload } = await jwtVerify(token, secret);
    if (!payload.sub) return null;
    return await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true, nom: true, email: true, role: true,
        adresse: true, ville: true,
        codePostal: true, pays: true,
        badgesFidelite: true,
      },
    });
  } catch {
    return null; // token expiré ou invalide
  }
}
