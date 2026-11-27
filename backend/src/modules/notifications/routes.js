import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { listQuery, idParam } from './schemas.js';
import * as controller from './controller.js';

const router = Router();

router.get('/', authenticate, validate({ query: listQuery }), controller.list);
router.put('/:id/read', authenticate, validate({ params: idParam }), controller.markRead);

export default router;
