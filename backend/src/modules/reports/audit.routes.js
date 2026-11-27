import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roles.js';
import { asyncHandler } from '../../middleware/errors.js';
import { listRecent } from '../../adapters/audit.js';

const router = Router();

router.get(
  '/live',
  authenticate,
  requireRole('ADMINISTRADOR', 'COORDINADOR'),
  asyncHandler(async (_req, res) => {
    const data = await listRecent(20);
    res.json({ data });
  })
);

export default router;
