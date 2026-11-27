import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roles.js';
import { validate } from '../../middleware/validate.js';
import { idParam } from './schemas.js';
import * as controller from './controller.js';

const router = Router();

router.get(
  '/student/:id',
  authenticate,
  requireRole('ESTUDIANTE'),
  validate({ params: idParam }),
  controller.getStudentMatches
);

router.get(
  '/project/:id',
  authenticate,
  requireRole('DOCENTE', 'ADMINISTRADOR'),
  validate({ params: idParam }),
  controller.getProjectCandidates
);

export default router;
