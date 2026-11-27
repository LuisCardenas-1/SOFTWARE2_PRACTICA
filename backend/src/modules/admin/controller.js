import { asyncHandler } from '../../middleware/errors.js';
import * as service from './service.js';

export const listUsers = asyncHandler(async (req, res) => {
  const result = await service.listUsers(req.queryValidated || { page: 1, limit: 20 });
  res.json(result);
});

export const createUser = asyncHandler(async (req, res) => {
  const result = await service.createUser(req.body, req.user.id);
  res.status(201).json(result);
});

export const updateUser = asyncHandler(async (req, res) => {
  const usuario = await service.updateUser(req.params.id, req.body, req.user.id);
  res.json({ usuario });
});

export const deactivateUser = asyncHandler(async (req, res) => {
  const result = await service.deactivateUser(req.params.id, req.user.id);
  res.json(result);
});

export const resetPassword = asyncHandler(async (req, res) => {
  const result = await service.resetPassword(req.params.id, req.body, req.user.id);
  res.json(result);
});

export const listProjects = asyncHandler(async (req, res) => {
  const data = await service.listProjects(req.queryValidated || { page: 1, limit: 20 });
  res.json({ data });
});

export const listCatalog = asyncHandler(async (req, res) => {
  const data = await service.listCatalog(req.queryValidated?.q || '');
  res.json({ data });
});

export const createCompetencia = asyncHandler(async (req, res) => {
  const competencia = await service.createCompetencia(req.body, req.user.id);
  res.status(201).json({ competencia });
});

export const updateCompetencia = asyncHandler(async (req, res) => {
  const competencia = await service.updateCompetencia(req.params.id, req.body, req.user.id);
  res.json({ competencia });
});

export const deactivateCompetencia = asyncHandler(async (req, res) => {
  const competencia = await service.deactivateCompetencia(req.params.id, req.user.id);
  res.json({ competencia });
});
