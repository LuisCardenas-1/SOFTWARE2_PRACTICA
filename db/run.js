#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { createRequire } = require('module');

const ROOT = path.resolve(__dirname, '..');
const MIGRATIONS = path.join(__dirname, 'migrations');
const SEEDS = path.join(__dirname, 'seeds');

function load(name) {
  try {
    return require(name);
  } catch (err) {
    const backendRequire = createRequire(path.join(ROOT, 'backend', 'package.json'));
    return backendRequire(name);
  }
}

const dotenv = load('dotenv');
dotenv.config({ path: path.join(ROOT, '.env') });

const { Pool } = load('pg');

function sortedFiles(dir, ext) {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(ext))
    .sort((a, b) => a.localeCompare(b));
}

async function ensureMigrationsTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      nombre VARCHAR(160) PRIMARY KEY,
      aplicada_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
}

async function runMigrations(pool) {
  const client = await pool.connect();
  try {
    await ensureMigrationsTable(client);
    for (const file of sortedFiles(MIGRATIONS, '.sql')) {
      const { rows } = await client.query('SELECT 1 FROM schema_migrations WHERE nombre = $1', [file]);
      if (rows.length) {
        console.log(`· migración ya aplicada: ${file}`);
        continue;
      }
      const sql = fs.readFileSync(path.join(MIGRATIONS, file), 'utf8');
      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query('INSERT INTO schema_migrations (nombre) VALUES ($1)', [file]);
        await client.query('COMMIT');
        console.log(`✓ migración aplicada: ${file}`);
      } catch (err) {
        await client.query('ROLLBACK');
        throw new Error(`Fallo en la migración ${file}: ${err.message}`);
      }
    }
  } finally {
    client.release();
  }
}

async function runSeeds(pool) {
  if (process.env.SKIP_DEMO === '1' || process.env.SKIP_DEMO === 'true') {
    console.log('· seeds demo omitidos (SKIP_DEMO)');
  }
  for (const file of sortedFiles(SEEDS, '.sql')) {
    await pool.query(fs.readFileSync(path.join(SEEDS, file), 'utf8'));
    console.log(`✓ seed aplicado: ${file}`);
  }
  if (process.env.SKIP_DEMO === '1' || process.env.SKIP_DEMO === 'true') return;
  for (const file of sortedFiles(SEEDS, '.js')) {
    const seed = require(path.join(SEEDS, file));
    await seed(pool, load);
    console.log(`✓ seed aplicado: ${file}`);
  }
}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('Falta DATABASE_URL en el entorno o en .env');
  }
  const pool = new Pool({ connectionString });
  try {
    await runMigrations(pool);
    await runSeeds(pool);
    console.log('✅ Base de datos lista (migraciones y seeds).');
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('✗ Error preparando la base de datos:', err.message);
  process.exit(1);
});
