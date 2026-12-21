// Client Prisma singleton (évite plusieurs instances en dev avec le hot-reload)
// Adaptateur pg (driverAdapters) : fonctionne sur Node (build) et sur Cloudflare
// Workers via le binding Hyperdrive.
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient; pool?: Pool };

const useHyperdrive = process.env.USE_HYPERDRIVE === 'true';

/**
 * Chaîne de connexion :
 *  - Workers   : le binding Hyperdrive (exposé dans process.env par OpenNext) fournit
 *                une connection string pointant vers son socket local — c'est le seul
 *                chemin qui permet le TCP vers PostgreSQL depuis le runtime Workers.
 *  - Node/dev  : variable d'environnement DATABASE_URL classique.
 */
function chaineConnexion(): string | undefined {
  const hyperdrive = useHyperdrive
    ? (process.env.HYPERDRIVE as unknown as { connectionString?: string } | undefined)
    : undefined;
  if (hyperdrive && typeof hyperdrive.connectionString === 'string') {
    return hyperdrive.connectionString;
  }
  return process.env.DATABASE_URL;
}

// Pool partagé : une seule instance par processus.
// Hors Hyperdrive (Vercel, dev) : le pooler Supabase présente une chaîne de
// certificats auto-signée — on chiffre la connexion sans vérification de CA.
const hyperdrive = useHyperdrive
  ? (process.env.HYPERDRIVE as unknown as { connectionString?: string } | undefined)
  : undefined;
const viaHyperdrive = Boolean(hyperdrive && typeof hyperdrive.connectionString === 'string');
const connectionString = chaineConnexion();

function estHoteSupabase(chaine?: string): boolean {
  if (!chaine) return false;
  try {
    const hote = new URL(chaine).hostname;
    return hote.endsWith('.supabase.co') || hote.endsWith('.supabase.com');
  } catch {
    return false;
  }
}

function avecSslSansVerification(chaine: string | undefined): string | undefined {
  if (!chaine) return undefined;
  try {
    const url = new URL(chaine);
    url.searchParams.set('sslmode', 'no-verify');
    return url.toString();
  } catch {
    return chaine;
  }
}

const sslSansVerification = !viaHyperdrive || estHoteSupabase(connectionString);
const connectionStringPool = sslSansVerification ? avecSslSansVerification(connectionString) : connectionString;

const pool =
  globalForPrisma.pool ??
  new Pool({
    connectionString: connectionStringPool,
    ssl: sslSansVerification ? { rejectUnauthorized: false } : undefined,
  });
if (process.env.NODE_ENV !== 'production') globalForPrisma.pool = pool;

const adapter = new PrismaPg(pool);

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
