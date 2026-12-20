// Test direct de connexion PostgreSQL — utilise pg depuis node_modules.
// Usage (sur ta machine, dans le dossier du projet) :
//   node scripts/test-db.mjs "postgresql://postgres.PROJECT_REF:MOT_DE_PASSE@aws-0-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require"
// La chaîne est passée en argument et n'est jamais affichée ni enregistrée.
import { Pool } from 'pg';

const chaine = process.argv[2];
if (!chaine || !chaine.startsWith('postgresql://')) {
  console.error('Usage : node scripts/test-db.mjs "postgresql://user:motdepasse@hote:5432/base?sslmode=require"');
  process.exit(1);
}

const url = new URL(chaine);
console.log('Hôte        :', url.hostname);
console.log('Port        :', url.port || '5432');
console.log('Base        :', url.pathname.slice(1));
console.log('Utilisateur :', url.username);
console.log('Mot de passe:', url.password ? `défini (${url.password.length} caractères)` : 'ABSENT !');
console.log('SSL         :', url.searchParams.get('sslmode') ?? 'non précisé');
console.log('');

const pool = new Pool({ connectionString: chaine, connectionTimeoutMillis: 15000 });
try {
  const res = await pool.query('SELECT current_user AS utilisateur, count(*) AS produits FROM product');
  console.log('✅ CONNEXION RÉUSSIE');
  console.log('   Connecté en tant que :', res.rows[0].utilisateur);
  console.log('   Produits en base     :', res.rows[0].produits);
  process.exit(0);
} catch (e) {
  console.error('❌ ÉCHEC :', e.code ?? '(sans code)');
  console.error('   ', (e.message ?? String(e)).slice(0, 400));
  process.exit(1);
} finally {
  await pool.end().catch(() => {});
}
