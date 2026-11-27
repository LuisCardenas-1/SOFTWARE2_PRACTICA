import { asyncHandler } from '../../middleware/errors.js';
import * as service from './service.js';

export const register = asyncHandler(async (req, res) => {
  const usuario = await service.register(req.body);
  res.status(201).json({ usuario });
});

export const login = asyncHandler(async (req, res) => {
  const data = await service.login(req.body);
  res.json(data);
});

export const logout = asyncHandler(async (req, res) => {
  const data = await service.logout(req.user);
  res.json(data);
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const data = await service.forgotPassword(req.body.email);
  res.json(data);
});

export const resetPassword = asyncHandler(async (req, res) => {
  const data = await service.resetPassword(req.body);
  res.json(data);
});

export const me = asyncHandler(async (req, res) => {
  const usuario = await service.me(req.user.id);
  res.json({ usuario });
});
