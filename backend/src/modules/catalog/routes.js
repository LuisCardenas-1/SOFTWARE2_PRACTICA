import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { catalogQuery } from './schemas.js';
import * as controller from './controller.js';

const router = Router();

router.get('/competencias', authenticate, validate({ query: catalogQuery }), controller.listCompetencias);
router.get('/intereses', authenticate, controller.listIntereses);

export default router;
