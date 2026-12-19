// Client Prisma singleton (évite plusieurs instances en dev avec le hot-reload)
// Adaptateur pg (driverAdapters) : fonctionne sur Node (build) et sur Cloudflare
// Workers via le binding Hyperdrive.
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient; pool?: Pool };

/**
 * Chaîne de connexion :
 *  - Workers   : le binding Hyperdrive (exposé dans process.env par OpenNext) fournit
 *                une connection string pointant vers son socket local — c'est le seul
 *                chemin qui permet le TCP vers PostgreSQL depuis le runtime Workers.
 *  - Node/dev  : variable d'environnement DATABASE_URL classique.
 */
function chaineConnexion(): string | undefined {
  const hyperdrive = process.env.HYPERDRIVE as unknown as { connectionString?: string } | undefined;
  if (hyperdrive && typeof hyperdrive.connectionString === 'string') {
    return hyperdrive.connectionString;
  }
  return process.env.DATABASE_URL;
}

// Pool partagé : une seule instance par processus
const pool = globalForPrisma.pool ?? new Pool({ connectionString: chaineConnexion() });
if (process.env.NODE_ENV !== 'production') globalForPrisma.pool = pool;

const adapter = new PrismaPg(pool);

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
