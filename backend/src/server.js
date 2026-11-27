import { createApp } from './app.js';
import { env } from './config/env.js';
import { initRedis, closeRedis } from './adapters/redis.js';
import { initMongo, closeMongo } from './adapters/audit.js';
import { initQueue, registerHandler, closeQueue } from './adapters/queue.js';
import { recalcForStudent, recalcForProject } from './modules/matching/service.js';
import { sendMail } from './adapters/mailer.js';

async function bootstrap() {
  initRedis();
  await initMongo();

  registerHandler('matching:recalcStudent', (data) => recalcForStudent(data.userId));
  registerHandler('matching:recalcProject', (data) => recalcForProject(data.projectId));
  registerHandler('email:send', (data) => sendMail(data));
  await initQueue();

  const app = createApp();
  const server = app.listen(env.API_PORT, () => {
    console.log(`SPAMS API escuchando en http://localhost:${env.API_PORT}/api`);
  });

  const shutdown = async () => {
    server.close();
    await closeQueue();
    await closeRedis();
    await closeMongo();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  console.error('No se pudo iniciar la API:', err);
  process.exit(1);
});
