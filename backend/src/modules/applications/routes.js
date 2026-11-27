import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roles.js';
import { validate } from '../../middleware/validate.js';
import { applySchema, updateEstadoSchema, idParam } from './schemas.js';
import * as controller from './controller.js';

const router = Router();

router.post('/', authenticate, requireRole('ESTUDIANTE'), validate({ body: applySchema }), controller.apply);
router.get('/mine', authenticate, requireRole('ESTUDIANTE'), controller.mine);
router.get(
  '/project/:id',
  authenticate,
  requireRole('DOCENTE'),
  validate({ params: idParam }),
  controller.byProject
);
router.put(
  '/:id',
  authenticate,
  requireRole('DOCENTE'),
  validate({ params: idParam, body: updateEstadoSchema }),
  controller.updateEstado
);

export default router;
