import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roles.js';
import { validate } from '../../middleware/validate.js';
import { updateProfileSchema } from './schemas.js';
import * as controller from './controller.js';

const router = Router();

router.get('/me/profile', authenticate, requireRole('ESTUDIANTE'), controller.getProfile);
router.put(
  '/me/profile',
  authenticate,
  requireRole('ESTUDIANTE'),
  validate({ body: updateProfileSchema }),
  controller.updateProfile
);
router.get('/me/summary', authenticate, requireRole('ESTUDIANTE'), controller.getSummary);

export default router;
