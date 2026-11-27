import { AppError } from '../../middleware/errors.js';
import * as usersRepo from '../../repositories/users.repository.js';
import * as catalogRepo from '../../repositories/catalog.repository.js';
import * as matchingService from '../matching/service.js';
import { enqueue } from '../../adapters/queue.js';
import { record } from '../../adapters/audit.js';
import { TIPOS_AUDITORIA, TOP_MATCHES } from '../../config/constants.js';
import { calcularPorcentajePerfil } from './score.js';

async function validarCompetencias(competencias) {
  const activas = await catalogRepo.listCompetencias({ onlyActive: true });
  const ids = new Set(activas.map((c) => c.id_competencia));
  for (const comp of competencias) {
    if (!ids.has(comp.idCompetencia)) {
      throw new AppError(
        'COMPETENCIA_INVALIDA',
        `La competencia ${comp.idCompetencia} no existe o está inactiva`,
        400
      );
    }
  }
}

async function validarIntereses(intereses) {
  const disponibles = await catalogRepo.listIntereses();
  const ids = new Set(disponibles.map((i) => i.id_interes));
  for (const id of intereses) {
    if (!ids.has(id)) {
      throw new AppError('INTERES_INVALIDO', `El interés ${id} no existe`, 400);
    }
  }
}

export async function getProfile(userId) {
  const data = await usersRepo.getProfileData(userId);
  if (!data) throw new AppError('NO_ENCONTRADO', 'Usuario no encontrado', 404);
  return data;
}

export async function updateProfile(userId, body) {
  if (body.competencias) await validarCompetencias(body.competencias);
  if (body.intereses) await validarIntereses(body.intereses);
  await usersRepo.saveProfile(userId, body);
  await record({
    usuario: String(userId),
    tipo: TIPOS_AUDITORIA.PERFIL_ACTUALIZADO,
    datos: {
      competencias: body.competencias?.length,
      intereses: body.intereses?.length
    }
  });
  await enqueue('matching:recalcStudent', { userId });
  return getProfile(userId);
}

export async function getSummary(userId) {
  const data = await usersRepo.getProfileData(userId);
  if (!data) throw new AppError('NO_ENCONTRADO', 'Usuario no encontrado', 404);
  const porcentaje = calcularPorcentajePerfil({
    nombre: data.usuario.nombre,
    programa: data.usuario.programa,
    semestre: data.usuario.semestre,
    competenciasCount: data.competencias.length,
    interesesCount: data.intereses.length
  });
  const matchesActivos = await matchingService.countMatches(userId);
  const recomendados = await matchingService.getTopProjects(userId, TOP_MATCHES);
  return {
    porcentajePerfil: porcentaje,
    competencias: data.competencias.length,
    matchesActivos,
    recomendados: recomendados.map((r) => ({ ...r, puntaje: Number(r.puntaje) }))
  };
}
