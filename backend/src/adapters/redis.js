import Redis from 'ioredis';
import { env } from '../config/env.js';

let client = null;
let ready = false;
const memory = new Map();

function memSet(key, value, ttlSeconds) {
  memory.set(key, { value, exp: Date.now() + ttlSeconds * 1000 });
}

function memGet(key) {
  const entry = memory.get(key);
  if (!entry) return null;
  if (entry.exp < Date.now()) {
    memory.delete(key);
    return null;
  }
  return entry.value;
}

export function initRedis() {
  if (!env.REDIS_URL) return;
  client = new Redis(env.REDIS_URL, {
    lazyConnect: true,
    maxRetriesPerRequest: null,
    connectTimeout: 3000,
    retryStrategy: (times) => Math.min(times * 200, 3000)
  });
  client.on('ready', () => {
    ready = true;
  });
  client.on('error', () => {
    ready = false;
  });
  client.on('close', () => {
    ready = false;
  });
  client.connect().catch(() => {
    console.warn('Redis no disponible todavía; usando respaldo en memoria.');
  });
}

export function redisAvailable() {
  return ready;
}

export async function setJSON(key, value, ttlSeconds = 300) {
  const serialized = JSON.stringify(value);
  if (ready) {
    try {
      await client.set(key, serialized, 'EX', ttlSeconds);
      return;
    } catch {
      /* cae a memoria */
    }
  }
  memSet(key, serialized, ttlSeconds);
}

export async function getJSON(key) {
  if (ready) {
    try {
      const raw = await client.get(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      /* cae a memoria */
    }
  }
  const raw = memGet(key);
  return raw ? JSON.parse(raw) : null;
}

export async function del(key) {
  if (ready) {
    try {
      await client.del(key);
    } catch {
      /* ignora */
    }
  }
  memory.delete(key);
}

export async function delByPrefix(prefix) {
  if (ready) {
    try {
      let cursor = '0';
      do {
        const [next, keys] = await client.scan(cursor, 'MATCH', `${prefix}*`, 'COUNT', 100);
        cursor = next;
        if (keys.length) await client.del(...keys);
      } while (cursor !== '0');
    } catch {
      /* ignora */
    }
  }
  for (const key of [...memory.keys()]) {
    if (key.startsWith(prefix)) memory.delete(key);
  }
}

export async function setSession(jti, data, ttlSeconds) {
  const key = `session:${jti}`;
  const serialized = JSON.stringify(data);
  if (ready) {
    try {
      await client.set(key, serialized, 'EX', ttlSeconds);
      return;
    } catch {
      /* cae a memoria */
    }
  }
  memSet(key, serialized, ttlSeconds);
}

export async function getSession(jti) {
  const key = `session:${jti}`;
  if (ready) {
    try {
      const raw = await client.get(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      /* cae a memoria */
    }
  }
  const raw = memGet(key);
  return raw ? JSON.parse(raw) : null;
}

export async function deleteSession(jti) {
  const key = `session:${jti}`;
  if (ready) {
    try {
      await client.del(key);
    } catch {
      /* ignora */
    }
  }
  memory.delete(key);
}

function esperar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function redisUp() {
  if (!client) return false;
  if (ready) return true;
  try {
    await Promise.race([client.connect().catch(() => {}), esperar(1500)]);
    if (!ready) return false;
    const pong = await Promise.race([client.ping().catch(() => null), esperar(1500)]);
    ready = pong === 'PONG';
    return ready;
  } catch {
    return false;
  }
}

export async function closeRedis() {
  if (client) {
    try {
      await client.quit();
    } catch {
      /* ignora */
    }
  }
}
