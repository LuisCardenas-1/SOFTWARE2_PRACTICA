import { asyncHandler } from '../../middleware/errors.js';
import * as service from './service.js';

export const list = asyncHandler(async (req, res) => {
  const query = req.queryValidated || { page: 1, limit: 20 };
  const result = await service.listProjects(query);
  res.json(result);
});

export const getById = asyncHandler(async (req, res) => {
  const proyecto = await service.getProject(req.params.id);
  res.json({ proyecto });
});

export const create = asyncHandler(async (req, res) => {
  const proyecto = await service.createProject(req.user.id, req.body);
  res.status(201).json({ proyecto });
});

export const update = asyncHandler(async (req, res) => {
  const proyecto = await service.updateProject(req.params.id, req.user.id, req.body);
  res.json({ proyecto });
});

export const mine = asyncHandler(async (req, res) => {
  const data = await service.listMine(req.user.id);
  res.json({ data });
});
