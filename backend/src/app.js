import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import pinoHttp from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env, corsOrigins } from './config/env.js';
import { registry, metricsMiddleware } from './config/metrics.js';
import { postgresUp } from './db/pool.js';
import { redisUp } from './adapters/redis.js';
import { mongoUp } from './adapters/audit.js';
import { notFound, errorHandler, asyncHandler } from './middleware/errors.js';
import authRoutes from './modules/auth/routes.js';
import profilesRoutes from './modules/profiles/routes.js';
import catalogRoutes from './modules/catalog/routes.js';
import projectsRoutes from './modules/projects/routes.js';
import matchingRoutes from './modules/matching/routes.js';
import applicationsRoutes from './modules/applications/routes.js';
import notificationsRoutes from './modules/notifications/routes.js';
import reportsRoutes from './modules/reports/routes.js';
import auditRoutes from './modules/reports/audit.routes.js';
import adminRoutes from './modules/admin/routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadOpenApi() {
  const candidates = [
    path.resolve(__dirname, '../../docs/openapi.yaml'),
    path.resolve(__dirname, '../../../docs/openapi.yaml')
  ];
  for (const file of candidates) {
    if (fs.existsSync(file)) return YAML.parse(fs.readFileSync(file, 'utf8'));
  }
  return {
    openapi: '3.0.3',
    info: { title: 'SPAMS API', version: '1.0.0' },
    paths: {}
  };
}

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || corsOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('Origen no permitido por CORS'));
      },
      credentials: true
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(
    pinoHttp({
      level: env.LOG_LEVEL,
      redact: ['req.headers.authorization', 'req.body.contrasena', 'req.body.password']
    })
  );
  app.use(metricsMiddleware);

  const globalLimiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        code: 'DEMASIADAS_PETICIONES',
        message: 'Demasiadas peticiones. Intenta de nuevo más tarde.',
        details: []
      }
    }
  });
  app.use('/api', globalLimiter);

  const openapi = loadOpenApi();
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi));

  app.get(
    '/api/health',
    asyncHandler(async (_req, res) => {
      const [postgres, redis, mongo] = await Promise.all([postgresUp(), redisUp(), mongoUp()]);
      const services = {
        postgres: postgres ? 'up' : 'down',
        redis: redis ? 'up' : 'down',
        mongo: mongo ? 'up' : 'down'
      };
      res.status(postgres ? 200 : 503).json({
        status: postgres ? 'ok' : 'degraded',
        services,
        timestamp: new Date().toISOString()
      });
    })
  );

  app.get('/api/metrics', async (_req, res) => {
    res.set('Content-Type', registry.contentType);
    res.end(await registry.metrics());
  });

  app.use('/api/auth', authRoutes);
  app.use('/api', profilesRoutes);
  app.use('/api/catalog', catalogRoutes);
  app.use('/api/projects', projectsRoutes);
  app.use('/api/matches', matchingRoutes);
  app.use('/api/applications', applicationsRoutes);
  app.use('/api/notifications', notificationsRoutes);
  app.use('/api/reports', reportsRoutes);
  app.use('/api/audit', auditRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
