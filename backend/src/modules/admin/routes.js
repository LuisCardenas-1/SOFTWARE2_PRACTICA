import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roles.js';
import { validate } from '../../middleware/validate.js';
import {
  userCreateSchema,
  userUpdateSchema,
  resetPasswordSchema,
  catalogCreateSchema,
  catalogUpdateSchema,
  usersQuery,
  catalogQuery,
  projectsQuery,
  idParam
} from './schemas.js';
import * as controller from './controller.js';

const router = Router();

router.use(authenticate);

router.get('/users', requireRole('ADMINISTRADOR'), validate({ query: usersQuery }), controller.listUsers);
router.post(
  '/users',
  requireRole('ADMINISTRADOR'),
  validate({ body: userCreateSchema }),
  controller.createUser
);
router.put(
  '/users/:id',
  requireRole('ADMINISTRADOR'),
  validate({ params: idParam, body: userUpdateSchema }),
  controller.updateUser
);
router.delete(
  '/users/:id',
  requireRole('ADMINISTRADOR'),
  validate({ params: idParam }),
  controller.deactivateUser
);
router.post(
  '/users/:id/reset-password',
  requireRole('ADMINISTRADOR'),
  validate({ params: idParam, body: resetPasswordSchema }),
  controller.resetPassword
);

router.get(
  '/projects',
  requireRole('ADMINISTRADOR', 'COORDINADOR'),
  validate({ query: projectsQuery }),
  controller.listProjects
);

router.get(
  '/catalog',
  requireRole('ADMINISTRADOR', 'COORDINADOR'),
  validate({ query: catalogQuery }),
  controller.listCatalog
);
router.post(
  '/catalog',
  requireRole('ADMINISTRADOR', 'COORDINADOR'),
  validate({ body: catalogCreateSchema }),
  controller.createCompetencia
);
router.put(
  '/catalog/:id',
  requireRole('ADMINISTRADOR', 'COORDINADOR'),
  validate({ params: idParam, body: catalogUpdateSchema }),
  controller.updateCompetencia
);
router.delete(
  '/catalog/:id',
  requireRole('ADMINISTRADOR', 'COORDINADOR'),
  validate({ params: idParam }),
  controller.deactivateCompetencia
);

export default router;
