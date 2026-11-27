import { AppError } from '../../middleware/errors.js';
import * as projectsRepo from '../../repositories/projects.repository.js';
import * as catalogRepo from '../../repositories/catalog.repository.js';
import { enqueue } from '../../adapters/queue.js';
import { record } from '../../adapters/audit.js';
import { TIPOS_AUDITORIA } from '../../config/constants.js';

async function validarRequisitos(requisitos) {
  const activas = await catalogRepo.listCompetencias({ onlyActive: true });
  const ids = new Set(activas.map((c) => c.id_competencia));
  const vistos = new Set();
  for (const req of requisitos) {
    if (!ids.has(req.idCompetencia)) {
      throw new AppError(
        'COMPETENCIA_INVALIDA',
        `La competencia ${req.idCompetencia} no existe o está inactiva`,
        400
      );
    }
    if (vistos.has(req.idCompetencia)) {
      throw new AppError('REQUISITO_DUPLICADO', 'No se puede repetir una competencia', 400);
    }
    vistos.add(req.idCompetencia);
  }
}

export async function listProjects({ area, q, page = 1, limit = 20 }) {
  const offset = (page - 1) * limit;
  const [data, total] = await Promise.all([
    projectsRepo.listOpen({ area, q, limit, offset }),
    projectsRepo.countOpen({ area, q })
  ]);
  return { data, pagination: { page, limit, total } };
}

export async function getProject(id) {
  const proyecto = await projectsRepo.getById(id);
  if (!proyecto) throw new AppError('NO_ENCONTRADO', 'Proyecto no encontrado', 404);
  return proyecto;
}

export async function createProject(docenteId, body) {
  await validarRequisitos(body.requisitos);
  const id = await projectsRepo.createProject({ ...body, idDocente: docenteId }, body.requisitos);
  await record({
    usuario: String(docenteId),
    tipo: TIPOS_AUDITORIA.PROYECTO_CREADO,
    datos: { idProyecto: id, titulo: body.titulo }
  });
  if (body.estado === 'ABIERTO') await enqueue('matching:recalcProject', { projectId: id });
  return getProject(id);
}

async function verificarPropietario(projectId, docenteId) {
  const ownerId = await projectsRepo.getOwnerId(projectId);
  if (ownerId === null) throw new AppError('NO_ENCONTRADO', 'Proyecto no encontrado', 404);
  if (String(ownerId) !== String(docenteId)) {
    throw new AppError('SIN_PERMISO', 'Solo puedes editar tus propios proyectos', 403);
  }
}

export async function updateProject(projectId, docenteId, body) {
  await verificarPropietario(projectId, docenteId);
  if (body.requisitos) await validarRequisitos(body.requisitos);
  await projectsRepo.updateProject(projectId, body, body.requisitos);
  await record({
    usuario: String(docenteId),
    tipo: TIPOS_AUDITORIA.PROYECTO_ACTUALIZADO,
    datos: { idProyecto: projectId, campos: Object.keys(body) }
  });
  if (body.estado === 'ABIERTO' || body.requisitos) {
    await enqueue('matching:recalcProject', { projectId });
  }
  return getProject(projectId);
}

export async function listMine(docenteId) {
  return projectsRepo.listMine(docenteId);
}

export async function listAll(query) {
  return projectsRepo.listAll(query);
}
