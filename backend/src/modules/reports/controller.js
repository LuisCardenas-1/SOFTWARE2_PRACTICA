import { asyncHandler } from '../../middleware/errors.js';
import * as service from './service.js';

export const metrics = asyncHandler(async (_req, res) => {
  const data = await service.getMetrics();
  res.json({ data });
});

export const matchings = asyncHandler(async (req, res) => {
  const days = req.queryValidated?.days ?? 7;
  const data = await service.getMatchings(days);
  res.json({ data });
});

export const recent = asyncHandler(async (req, res) => {
  const limit = req.queryValidated?.limit ?? 20;
  const data = await service.getRecent(limit);
  res.json({ data });
});
