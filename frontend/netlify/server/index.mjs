import { createServer } from 'node:http';
import { getContext, onShutdown } from '@netlify/server';
import { createApp } from '../../../backend/src/app.js';
import { configureAudit } from '../../../backend/src/adapters/audit.js';
import { sendMail } from '../../../backend/src/adapters/mailer.js';
import { configureBackgroundJobs, registerHandler } from '../../../backend/src/adapters/queue.js';
import { configureSessions } from '../../../backend/src/adapters/session.js';
import { configurePool } from '../../../backend/src/db/pool.js';
import {
  recalcForProject,
  recalcForStudent
} from '../../../backend/src/modules/matching/service.js';
import { auditStore, closePool, createSessionStore, getPool } from './database.mjs';

configurePool(getPool);
configureSessions(
  createSessionStore(() => {
    const { context, branch } = getContext().deploy;
    return context === 'production' ? context : `${context}:${branch}`;
  })
);
configureAudit(auditStore);

registerHandler('matching:recalcStudent', ({ userId }) => recalcForStudent(userId));
registerHandler('matching:recalcProject', ({ projectId }) => recalcForProject(projectId));
registerHandler('email:send', sendMail);
configureBackgroundJobs((run) => getContext().waitUntil(Promise.resolve().then(run)));

onShutdown(async ({ drained }) => {
  await drained;
  await closePool();
});

const requestOrigin = () => getContext().url.origin;
const app = createApp({
  netlify: true,
  requestOrigin,
  frontendUrl: () => process.env.FRONTEND_URL || requestOrigin()
});

export default createServer(app);
