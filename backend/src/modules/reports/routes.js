import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roles.js';
import { validate } from '../../middleware/validate.js';
import { daysQuery, recentQuery } from './schemas.js';
import * as controller from './controller.js';

const router = Router();

router.use(authenticate, requireRole('ADMINISTRADOR', 'COORDINADOR'));
router.get('/metrics', controller.metrics);
router.get('/matchings', validate({ query: daysQuery }), controller.matchings);
router.get('/recent', validate({ query: recentQuery }), controller.recent);

export default router;
