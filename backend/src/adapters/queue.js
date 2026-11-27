import { env } from '../config/env.js';
import { redisAvailable } from './redis.js';

let queue = null;
let worker = null;
const handlers = new Map();

export function registerHandler(name, fn) {
  handlers.set(name, fn);
}

function connectionOptions() {
  const url = new URL(env.REDIS_URL);
  const options = {
    host: url.hostname,
    port: Number(url.port || 6379)
  };
  if (url.password) options.password = decodeURIComponent(url.password);
  if (url.username) options.username = decodeURIComponent(url.username);
  return options;
}

export async function initQueue() {
  if (!env.REDIS_URL) return;
  if (!redisAvailable()) {
    console.warn('Redis no disponible; las colas se ejecutan en línea.');
    return;
  }
  try {
    const { Queue, Worker } = await import('bullmq');
    const connection = connectionOptions();
    queue = new Queue('spams', { connection });
    worker = new Worker(
      'spams',
      async (job) => {
        const handler = handlers.get(job.name);
        if (handler) await handler(job.data);
      },
      { connection }
    );
    queue.on('error', (err) => console.warn('Cola BullMQ:', err.message));
    worker.on('error', (err) => console.warn('Worker BullMQ:', err.message));
    worker.on('failed', (job, err) => {
      console.warn(`Job ${job?.name} falló:`, err.message);
    });
    console.log('· Cola BullMQ conectada.');
  } catch (err) {
    queue = null;
    console.warn('Cola BullMQ no disponible; se ejecuta en línea:', err.message);
  }
}

export async function enqueue(name, data) {
  if (queue) {
    try {
      await queue.add(name, data, {
        attempts: 3,
        backoff: { type: 'exponential', delay: 1000 },
        removeOnComplete: true,
        removeOnFail: 50
      });
      return;
    } catch {
      /* cae a ejecución en línea */
    }
  }
  const handler = handlers.get(name);
  if (handler) {
    setImmediate(() => {
      Promise.resolve(handler(data)).catch((err) =>
        console.warn(`Job en línea ${name} falló:`, err.message)
      );
    });
  }
}

export async function closeQueue() {
  if (worker) {
    try {
      await worker.close();
    } catch {
      /* ignora */
    }
  }
  if (queue) {
    try {
      await queue.close();
    } catch {
      /* ignora */
    }
  }
}
