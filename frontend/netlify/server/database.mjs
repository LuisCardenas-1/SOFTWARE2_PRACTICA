import { randomBytes } from 'node:crypto';
import { getDatabase } from '@netlify/database';
import { and, desc, eq, gt, lte } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { audit, session, signingKey } from '../../db/schema.ts';

let pool;
let db;

export function getPool() {
  if (!pool) {
    pool = getDatabase().pool;
    pool.on('error', () => console.error('Error en la conexión a Netlify Database.'));
  }
  return pool;
}

export async function closePool() {
  if (pool) await pool.end();
}

function getDb() {
  db ??= drizzle({ client: getPool() });
  return db;
}

export function createSessionStore(getEnvironment) {
  const keys = new Map();
  return {
    async signingKey() {
      const entorno = getEnvironment();
      if (!keys.has(entorno)) keys.set(entorno, await loadSigningKey(entorno));
      return keys.get(entorno);
    },
    async save(id, datos, ttlSeconds) {
      const now = new Date();
      const expiraAt = new Date(now.getTime() + ttlSeconds * 1000);
      await getDb().delete(session).where(lte(session.expiraAt, now));
      await getDb().insert(session).values({ id, datos, expiraAt });
    },
    async get(id) {
      const [active] = await getDb()
        .select({ datos: session.datos })
        .from(session)
        .where(and(eq(session.id, id), gt(session.expiraAt, new Date())));
      return active?.datos ?? null;
    },
    async remove(id) {
      await getDb().delete(session).where(eq(session.id, id));
    },
    required: () => true
  };
}

async function loadSigningKey(entorno) {
  const database = getDb();
  const [existing] = await database
    .select()
    .from(signingKey)
    .where(eq(signingKey.entorno, entorno));
  if (existing) return existing.valor;
  await database
    .insert(signingKey)
    .values({ entorno, valor: randomBytes(32).toString('hex') })
    .onConflictDoNothing();
  const [stored] = await database.select().from(signingKey).where(eq(signingKey.entorno, entorno));
  return stored.valor;
}

export const auditStore = {
  record: (event) => getDb().insert(audit).values(event),
  listRecent: (limit) =>
    getDb()
      .select({
        timestamp: audit.timestamp,
        usuario: audit.usuario,
        tipo: audit.tipo,
        datos: audit.datos
      })
      .from(audit)
      .orderBy(desc(audit.timestamp), desc(audit.id))
      .limit(limit)
};
