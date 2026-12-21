import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import bcrypt from 'bcryptjs';

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.NEW_ADMIN_PASSWORD;

  if (!databaseUrl || !email || !password) {
    throw new Error('DATABASE_URL, ADMIN_EMAIL et NEW_ADMIN_PASSWORD sont requis.');
  }
  if (password.length < 12) {
    throw new Error('Le nouveau mot de passe doit contenir au moins 12 caractères.');
  }

  const pool = new Pool({ connectionString: databaseUrl });
  const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, role: true },
    });
    if (!user) throw new Error('Aucun compte ne correspond à cet e-mail.');
    if (user.role !== 'ADMIN') throw new Error('Le compte sélectionné n’a pas le rôle ADMIN.');

    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: passwordHash },
    });
    console.log('Mot de passe administrateur mis à jour.');
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : 'Échec de la réinitialisation.');
  process.exitCode = 1;
});
