import { asyncHandler, AppError } from '../../middleware/errors.js';
import * as projectsRepo from '../../repositories/projects.repository.js';
import * as service from './service.js';

export const getStudentMatches = asyncHandler(async (req, res) => {
  const studentId = req.params.id;
  if (req.user.rol === 'ESTUDIANTE' && String(req.user.id) !== String(studentId)) {
    throw new AppError('SIN_PERMISO', 'Solo puedes consultar tus propios matches', 403);
  }
  const data = await service.getStudentMatches(studentId);
  res.json({ data });
});

export const getProjectCandidates = asyncHandler(async (req, res) => {
  const projectId = req.params.id;
  const ownerId = await projectsRepo.getOwnerId(projectId);
  if (ownerId === null) {
    throw new AppError('NO_ENCONTRADO', 'Proyecto no encontrado', 404);
  }
  if (req.user.rol === 'DOCENTE' && String(ownerId) !== String(req.user.id)) {
    throw new AppError('SIN_PERMISO', 'Solo puedes ver candidatos de tus proyectos', 403);
  }
  const data = await service.getProjectCandidates(projectId);
  res.json({ data });
});
