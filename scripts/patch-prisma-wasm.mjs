// Prépare le bundle OpenNext pour Cloudflare Workers :
// remplace, dans `.open-next/server-functions/default/handler.mjs`, le chargement
// du compilateur WASM de Prisma via `fs.readFileSync` (impossible sur Workers)
// par un `import('./node_modules/.prisma/client/query_compiler_bg.wasm?module')`
// que wrangler résout nativement (module WebAssembly compilé), et copie le
// fichier .wasm à l'emplacement correspondant.
// Usage : node scripts/patch-prisma-wasm.mjs   (après opennextjs-cloudflare build)
import { readFileSync, writeFileSync, copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const dossierServer = join(racine, '.open-next/server-functions/default');
const cheminHandler = join(dossierServer, 'handler.mjs');
const sourceWasm = join(racine, 'node_modules/.prisma/client/query_compiler_bg.wasm');
const cibleWasm = join(dossierServer, 'node_modules/.prisma/client/query_compiler_bg.wasm');

const IMPORT_WASM = 'import("./node_modules/.prisma/client/query_compiler_bg.wasm?module")';

let handler = readFileSync(cheminHandler, 'utf8');

if (handler.includes(IMPORT_WASM)) {
  console.log('handler.mjs déjà patché.');
} else {
  const regex = /getQueryCompilerWasmModule:async\(\)=>\{let[^}]*?readFileSync\(queryCompilerWasmFilePath\);return new WebAssembly\.Module\(queryCompilerWasmFileBytes\)\}/;
  const remplacement = `getQueryCompilerWasmModule:async()=>(await ${IMPORT_WASM}).default`;
  if (!regex.test(handler)) {
    console.error('⚠️ Bloc fs du compilateur WASM introuvable dans handler.mjs — patch ignoré.');
    process.exit(1);
  }
  handler = handler.replace(regex, remplacement);
  writeFileSync(cheminHandler, handler);
  console.log('✅ handler.mjs patché : WASM chargé via import ?module.');
}

try {
  mkdirSync(dirname(cibleWasm), { recursive: true });
  copyFileSync(sourceWasm, cibleWasm);
  console.log('✅ query_compiler_bg.wasm copié dans le bundle OpenNext.');
} catch (e) {
  console.error('⚠️ Copie du WASM impossible :', e.message);
  process.exit(1);
}
