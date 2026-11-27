import { asyncHandler } from '../../middleware/errors.js';
import * as service from './service.js';

export const apply = asyncHandler(async (req, res) => {
  const postulacion = await service.apply(req.user.id, req.body);
  res.status(201).json({ postulacion });
});

export const mine = asyncHandler(async (req, res) => {
  const data = await service.listMine(req.user.id);
  res.json({ data });
});

export const byProject = asyncHandler(async (req, res) => {
  const data = await service.listByProject(req.params.id, req.user.id);
  res.json({ data });
});

export const updateEstado = asyncHandler(async (req, res) => {
  const postulacion = await service.updateEstado(req.params.id, req.user.id, req.body.estado);
  res.json({ postulacion });
});
