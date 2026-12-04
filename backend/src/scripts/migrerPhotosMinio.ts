/**
 * MIGRATION DES PHOTOS DU CATALOGUE VERS MINIO
 * =============================================
 * Les photos du catalogue de départ sont servies depuis le site (frontend/public/products,
 * adresses « /products/xxx.jpg »). Ce script :
 *   1. envoie chaque photo dans le bucket MinIO des produits, sous « catalogue/xxx.jpg » ;
 *   2. remplace dans la base (PostgreSQL, ou backend/data/store.json sans PostgreSQL)
 *      les adresses « /products/xxx.jpg » par « /jumelles-products/catalogue/xxx.jpg ».
 *
 * Rejouable sans risque : une photo déjà présente dans MinIO n'est pas renvoyée,
 * une adresse déjà migrée n'est pas retouchée.
 *
 * PRÉREQUIS : MinIO (et PostgreSQL s'il est utilisé) démarrés avec Docker :
 *   docker compose -f docker-compose.yml up -d postgres minio minio-init
 *
 * UTILISATION (depuis le dossier backend) :
 *   npm run photos:minio -- --essai     → affiche ce qui serait fait, ne modifie rien
 *   npm run photos:minio                → effectue la migration
 *   Option : --dossier <chemin>          → dossier des photos (défaut : ../frontend/public/products)
 *
 * Les réglages sont lus dans backend/.env puis dans le .env racine (celui de Docker).
 * Si DATABASE_URL est absent, il est construit à partir de POSTGRES_USER / POSTGRES_PASSWORD /
 * POSTGRES_DB (base Docker exposée sur 127.0.0.1:5432). MINIO_ENDPOINT vaut « localhost »
 * par défaut (MinIO Docker exposé sur 127.0.0.1:9000).
 */
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

const args = process.argv.slice(2);
const DRY_RUN = args.includes('--essai');
const dirArg = args.indexOf('--dossier');
const PHOTOS_DIR = path.resolve(
  dirArg >= 0 && args[dirArg + 1] ? args[dirArg + 1] : path.join(__dirname, '../../../frontend/public/products')
);

const LEGACY_PREFIX = '/products/';
const KEY_PREFIX = 'catalogue/';

// Réglages : backend/.env d'abord, puis le .env racine (Docker) pour ce qui manque
dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../.env') });

if (!process.env.DATABASE_URL && process.env.POSTGRES_USER && process.env.POSTGRES_PASSWORD && process.env.POSTGRES_DB) {
  const u = encodeURIComponent(process.env.POSTGRES_USER);
  const pw = encodeURIComponent(process.env.POSTGRES_PASSWORD);
  process.env.DATABASE_URL = `postgres://${u}:${pw}@127.0.0.1:5432/${process.env.POSTGRES_DB}`;
}
// Le .env Docker désigne MinIO par « minio » (nom interne) : depuis l'ordinateur c'est localhost
if (!process.env.MINIO_ENDPOINT || process.env.MINIO_ENDPOINT === 'minio') process.env.MINIO_ENDPOINT = 'localhost';

const log = (msg: string) => console.log(msg);

async function main() {
  // Import après la préparation de l'environnement : db.ts et minio.ts le lisent au chargement
  const { memoryStore, initDatabase, persistStore, pool } = await import('../config/db');
  const minio = await import('../config/minio');
  const { detectImageType } = await import('../controllers/uploadController');

  log(`\n=== Migration des photos du catalogue vers MinIO${DRY_RUN ? ' (ESSAI : rien ne sera modifié)' : ''} ===`);
  log(`Dossier des photos : ${PHOTOS_DIR}`);
  log(`Base de données    : ${process.env.DATABASE_URL ? 'PostgreSQL' : 'fichier backend/data/store.json'}`);
  log(`MinIO              : ${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT || '9000'} · bucket « ${minio.BUCKET_PRODUCTS} »\n`);

  if (!DRY_RUN && !minio.isMinioConfigured) {
    throw new Error('MINIO_ACCESS_KEY / MINIO_SECRET_KEY introuvables (backend/.env ou .env racine).');
  }

  await initDatabase();
  // PostgreSQL prévu mais injoignable : on s'arrête avant toute modification
  if (process.env.DATABASE_URL) {
    await pool.query('SELECT 1').catch((e: any) => {
      throw new Error(`PostgreSQL injoignable (${e.message}).`);
    });
  }

  // Adresses à migrer : uniquement « /products/<fichier> »
  const toMigrate = new Map<string, string[]>(); // fichier → articles concernés
  for (const p of memoryStore.products) {
    for (const img of p.images || []) {
      if (typeof img.minioUrl === 'string' && img.minioUrl.startsWith(LEGACY_PREFIX)) {
        const file = img.minioUrl.slice(LEGACY_PREFIX.length);
        toMigrate.set(file, [...(toMigrate.get(file) || []), p.name]);
      }
    }
  }

  if (toMigrate.size === 0) {
    log('Aucune adresse « /products/… » dans la base : rien à migrer.');
    return { pool, changed: false };
  }
  log(`${toMigrate.size} photo(s) à migrer.\n`);

  if (!DRY_RUN) await minio.initMinioBuckets();

  const publicBase = (process.env.MINIO_PUBLIC_URL || '').replace(/\/$/, '');
  const newUrlFor = new Map<string, string>();
  let sent = 0;
  let skipped = 0;
  const missing: string[] = [];

  for (const file of toMigrate.keys()) {
    // Nom de fichier simple uniquement (pas de sous-dossier ni de « .. »)
    if (!/^[a-zA-Z0-9][a-zA-Z0-9_\-.]*$/.test(file) || file.includes('..')) {
      missing.push(`${file} (nom refusé)`);
      continue;
    }
    const filePath = path.join(PHOTOS_DIR, file);
    if (!fs.existsSync(filePath)) {
      missing.push(file);
      continue;
    }
    const body = fs.readFileSync(filePath);
    const type = detectImageType(body);
    if (!type) {
      missing.push(`${file} (pas une image JPEG / PNG / WEBP)`);
      continue;
    }

    const key = `${KEY_PREFIX}${file}`;
    newUrlFor.set(file, `${publicBase}/${minio.BUCKET_PRODUCTS}/${key}`);

    if (DRY_RUN) {
      log(`  · ${file}  →  ${newUrlFor.get(file)}`);
      continue;
    }
    if (await minio.productImageExists(key)) {
      skipped++;
      log(`  = ${file} déjà dans MinIO`);
    } else {
      await minio.putProductImage(key, body, type.mime);
      sent++;
      log(`  + ${file} envoyé (${Math.round(body.length / 1024)} Ko)`);
    }
  }

  // Remplacement des adresses (seulement pour les photos réellement présentes dans MinIO)
  let replaced = 0;
  for (const p of memoryStore.products) {
    for (const img of p.images || []) {
      if (typeof img.minioUrl !== 'string' || !img.minioUrl.startsWith(LEGACY_PREFIX)) continue;
      const next = newUrlFor.get(img.minioUrl.slice(LEGACY_PREFIX.length));
      if (next) {
        if (!DRY_RUN) img.minioUrl = next;
        replaced++;
      }
    }
  }

  log('');
  if (DRY_RUN) {
    log(`ESSAI : ${newUrlFor.size} photo(s) seraient envoyées, ${replaced} adresse(s) remplacées.`);
  } else {
    await persistStore();
    log(`Terminé : ${sent} envoyée(s), ${skipped} déjà présente(s), ${replaced} adresse(s) mises à jour dans la base.`);
  }
  if (missing.length > 0) {
    log(`\nATTENTION : ${missing.length} photo(s) non migrée(s), adresse inchangée :`);
    missing.forEach((m) => log(`  ! ${m}`));
    process.exitCode = 2;
  }
  return { pool, changed: !DRY_RUN && replaced > 0 };
}

main()
  .then(async ({ pool }) => {
    await pool.end().catch(() => undefined);
  })
  .catch((err) => {
    console.error(`\nÉCHEC de la migration : ${err.message}`);
    console.error('Rien n\'a été modifié dans la base. Vérifiez que Docker (MinIO / PostgreSQL) est démarré.');
    process.exit(1);
  });
