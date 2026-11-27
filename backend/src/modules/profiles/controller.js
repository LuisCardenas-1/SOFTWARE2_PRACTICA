import { asyncHandler } from '../../middleware/errors.js';
import * as service from './service.js';

export const getProfile = asyncHandler(async (req, res) => {
  const data = await service.getProfile(req.user.id);
  res.json(data);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const data = await service.updateProfile(req.user.id, req.body);
  res.json(data);
});

export const getSummary = asyncHandler(async (req, res) => {
  const data = await service.getSummary(req.user.id);
  res.json(data);
});
