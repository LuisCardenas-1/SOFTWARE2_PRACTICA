import { asyncHandler } from '../../middleware/errors.js';
import * as service from './service.js';

export const listCompetencias = asyncHandler(async (req, res) => {
  const q = req.queryValidated?.q || '';
  const data = await service.listCompetencias(q);
  res.json({ data });
});

export const listIntereses = asyncHandler(async (req, res) => {
  const data = await service.listIntereses();
  res.json({ data });
});
