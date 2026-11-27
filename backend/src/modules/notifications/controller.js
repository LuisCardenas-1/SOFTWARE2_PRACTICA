import { asyncHandler } from '../../middleware/errors.js';
import * as service from './service.js';

export const list = asyncHandler(async (req, res) => {
  const result = await service.list(req.user.id, req.queryValidated || {});
  res.json(result);
});

export const markRead = asyncHandler(async (req, res) => {
  const notificacion = await service.markRead(req.params.id, req.user.id);
  res.json({ notificacion });
});
