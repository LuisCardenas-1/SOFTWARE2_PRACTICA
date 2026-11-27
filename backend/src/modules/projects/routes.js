import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roles.js';
import { validate } from '../../middleware/validate.js';
import {
  createProjectSchema,
  updateProjectSchema,
  listQuery,
  idParam
} from './schemas.js';
import * as controller from './controller.js';

const router = Router();

router.get('/', authenticate, validate({ query: listQuery }), controller.list);
router.get('/mine', authenticate, requireRole('DOCENTE'), controller.mine);
router.get('/:id', authenticate, validate({ params: idParam }), controller.getById);
router.post(
  '/',
  authenticate,
  requireRole('DOCENTE'),
  validate({ body: createProjectSchema }),
  controller.create
);
router.put(
  '/:id',
  authenticate,
  requireRole('DOCENTE'),
  validate({ params: idParam, body: updateProjectSchema }),
  controller.update
);

export default router;
