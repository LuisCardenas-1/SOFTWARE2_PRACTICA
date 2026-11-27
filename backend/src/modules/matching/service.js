import * as matchingRepo from '../../repositories/matching.repository.js';
import * as projectsRepo from '../../repositories/projects.repository.js';
import * as usersRepo from '../../repositories/users.repository.js';
import * as notificationsRepo from '../../repositories/notifications.repository.js';
import { enqueue } from '../../adapters/queue.js';
import { record } from '../../adapters/audit.js';
import { matchingDuration } from '../../config/metrics.js';
import { getJSON, setJSON, del, delByPrefix } from '../../adapters/redis.js';
import {
  CACHE_TTL_SECONDS,
  MATCH_ALTO,
  NOTIF_TIPOS,
  TIPOS_AUDITORIA
} from '../../config/constants.js';
import { generarRanking } from './ranking.js';
import { SimilitudPonderada } from './strategies/SimilitudPonderada.js';

const estrategia = new SimilitudPonderada();

function agruparProyectos(rows) {
  const map = new Map();
  for (const row of rows) {
    if (!map.has(row.id_proyecto)) map.set(row.id_proyecto, { titulo: row.titulo, requisitos: [] });
    if (row.id_competencia) {
      map.get(row.id_proyecto).requisitos.push({ idCompetencia: row.id_competencia, peso: row.peso });
    }
  }
  return map;
}

function perfilesPorUsuario(comps) {
  const map = new Map();
  for (const c of comps) {
    if (!map.has(c.id_usuario)) map.set(c.id_usuario, new Map());
    map.get(c.id_usuario).set(c.id_competencia, c.nivel_dominio);
  }
  return map;
}

async function notificarMatchAlto(userId, titulo, puntaje) {
  const mensaje = `Tienes un match alto con el proyecto "${titulo}".`;
  if (await notificationsRepo.existsSimilar(userId, NOTIF_TIPOS.MATCH_ALTO, mensaje)) return;
  await notificationsRepo.create({ userId, tipo: NOTIF_TIPOS.MATCH_ALTO, mensaje });
  const usuario = await usersRepo.findById(userId);
  if (usuario?.email) {
    await enqueue('email:send', {
      to: usuario.email,
      subject: 'SPAMS — nuevo match alto',
      text: `${mensaje} Compatibilidad: ${puntaje}%.`
    });
  }
}

export async function recalcForStudent(userId) {
  const end = matchingDuration.startTimer();
  const perfilRows = await matchingRepo.getPerfilRows(userId);
  const perfil = new Map(perfilRows.map((r) => [r.id_competencia, r.nivel_dominio]));
  const proyectos = agruparProyectos(await matchingRepo.getOpenProjectsWithRequisitos());
  let procesados = 0;

  if (perfil.size) {
    for (const [projectId, { titulo, requisitos }] of proyectos.entries()) {
      if (!requisitos.length) continue;
      const puntaje = estrategia.calcular(requisitos, perfil);
      await matchingRepo.upsertResultado(userId, projectId, puntaje);
      procesados += 1;
      if (puntaje >= MATCH_ALTO) await notificarMatchAlto(userId, titulo, puntaje);
    }
  }

  await del(`matches:estudiante:${userId}`);
  await delByPrefix('ranking:proyecto:');
  await record({
    usuario: String(userId),
    tipo: TIPOS_AUDITORIA.MATCHING,
    datos: { alcance: 'estudiante', idUsuario: userId, proyectos: procesados }
  });
  end();
  return { procesados };
}

export async function recalcForProject(projectId) {
  const end = matchingDuration.startTimer();
  const requisitos = await matchingRepo.getRequisitos(projectId);
  const proyecto = await projectsRepo.getById(projectId);
  const { students, comps } = await matchingRepo.getActiveStudentsWithCompetencias();
  const perfiles = perfilesPorUsuario(comps);
  const reqs = requisitos.map((r) => ({ idCompetencia: r.id_competencia, peso: r.peso }));
  let procesados = 0;

  if (reqs.length) {
    for (const student of students) {
      const perfil = perfiles.get(student.id_usuario);
      if (!perfil || !perfil.size) continue;
      const puntaje = estrategia.calcular(reqs, perfil);
      await matchingRepo.upsertResultado(student.id_usuario, projectId, puntaje);
      procesados += 1;
      if (puntaje >= MATCH_ALTO && proyecto) {
        await notificarMatchAlto(student.id_usuario, proyecto.titulo, puntaje);
      }
    }
  }

  await delByPrefix('ranking:proyecto:');
  await delByPrefix('matches:estudiante:');
  await record({
    usuario: 'sistema',
    tipo: TIPOS_AUDITORIA.MATCHING,
    datos: { alcance: 'proyecto', idProyecto: projectId, estudiantes: procesados }
  });
  end();
  return { procesados };
}

export async function getStudentMatches(studentId) {
  const cacheKey = `matches:estudiante:${studentId}`;
  const cached = await getJSON(cacheKey);
  if (cached) return cached;

  let rows = await matchingRepo.getStudentMatches(studentId);
  if (!rows.length) {
    await recalcForStudent(studentId);
    rows = await matchingRepo.getStudentMatches(studentId);
  }
  const normalizados = rows.map((r) => ({
    ...r,
    puntaje: Number(r.puntaje),
    fechaRegistro: r.fecha_publicacion
  }));
  const ranking = generarRanking(normalizados);
  await setJSON(cacheKey, ranking, CACHE_TTL_SECONDS);
  return ranking;
}

export async function getProjectCandidates(projectId) {
  const cacheKey = `ranking:proyecto:${projectId}`;
  const cached = await getJSON(cacheKey);
  if (cached) return cached;

  let rows = await matchingRepo.getProjectCandidates(projectId);
  if (!rows.length) {
    await recalcForProject(projectId);
    rows = await matchingRepo.getProjectCandidates(projectId);
  }
  const normalizados = rows.map((r) => ({
    ...r,
    puntaje: Number(r.puntaje),
    fechaRegistro: r.fecha_registro
  }));
  const ranking = generarRanking(normalizados);
  await setJSON(cacheKey, ranking, CACHE_TTL_SECONDS);
  return ranking;
}

export async function countMatches(userId) {
  return matchingRepo.countStudentMatches(userId);
}

export async function getTopProjects(userId, limit) {
  return matchingRepo.getTopProjects(userId, limit);
}
