import { query } from '../db/pool.js';

export async function getPerfilRows(userId) {
  const { rows } = await query(
    'SELECT id_competencia, nivel_dominio FROM usuario_competencia WHERE id_usuario = $1',
    [userId]
  );
  return rows;
}

export async function getRequisitos(projectId) {
  const { rows } = await query(
    'SELECT id_competencia, peso FROM requisito_competencia WHERE id_proyecto = $1',
    [projectId]
  );
  return rows;
}

export async function getOpenProjectsWithRequisitos() {
  const { rows } = await query(
    `SELECT p.id_proyecto, p.titulo, rc.id_competencia, rc.peso
     FROM proyecto p LEFT JOIN requisito_competencia rc ON rc.id_proyecto = p.id_proyecto
     WHERE p.estado = 'ABIERTO'`
  );
  return rows;
}

export async function getActiveStudentsWithCompetencias() {
  const { rows: students } = await query(
    `SELECT id_usuario FROM usuario WHERE rol = 'ESTUDIANTE' AND estado = 'ACTIVO'`
  );
  const { rows: comps } = await query(
    'SELECT id_usuario, id_competencia, nivel_dominio FROM usuario_competencia'
  );
  return { students, comps };
}

export async function upsertResultado(userId, projectId, puntaje) {
  await query(
    `INSERT INTO resultado_matching (id_usuario, id_proyecto, puntaje)
     VALUES ($1,$2,$3)
     ON CONFLICT (id_usuario, id_proyecto)
     DO UPDATE SET puntaje = EXCLUDED.puntaje, fecha_calculo = now()`,
    [userId, projectId, puntaje]
  );
}

export async function getStudentMatches(userId) {
  const { rows } = await query(
    `SELECT rm.puntaje, p.id_proyecto, p.titulo, p.descripcion, p.area, p.cupos,
            p.estado, p.duracion_semanas, u.nombre AS docente,
            COALESCE((SELECT json_agg(json_build_object('idCompetencia', rc.id_competencia, 'nombre', c.nombre, 'peso', rc.peso))
              FROM requisito_competencia rc JOIN competencia c USING (id_competencia)
              WHERE rc.id_proyecto = p.id_proyecto), '[]') AS requisitos
     FROM resultado_matching rm
     JOIN proyecto p ON p.id_proyecto = rm.id_proyecto
     JOIN usuario u ON u.id_usuario = p.id_docente
     WHERE rm.id_usuario = $1 AND p.estado = 'ABIERTO'
     ORDER BY rm.puntaje DESC, p.fecha_publicacion ASC NULLS LAST`,
    [userId]
  );
  return rows;
}

export async function getTopProjects(userId, limit = 3) {
  const { rows } = await query(
    `SELECT rm.puntaje, p.id_proyecto, p.titulo, p.area, p.cupos, p.estado, u.nombre AS docente
     FROM resultado_matching rm
     JOIN proyecto p ON p.id_proyecto = rm.id_proyecto
     JOIN usuario u ON u.id_usuario = p.id_docente
     WHERE rm.id_usuario = $1 AND p.estado = 'ABIERTO'
     ORDER BY rm.puntaje DESC LIMIT $2`,
    [userId, limit]
  );
  return rows;
}

export async function getProjectCandidates(projectId) {
  const { rows } = await query(
    `SELECT rm.id_usuario, rm.puntaje, u.nombre, u.email, u.programa, u.semestre, u.fecha_registro,
            COALESCE((SELECT json_agg(json_build_object('nombre', c.nombre, 'nivel', uc.nivel_dominio))
              FROM usuario_competencia uc JOIN competencia c USING (id_competencia)
              WHERE uc.id_usuario = u.id_usuario), '[]') AS competencias,
            (SELECT po.estado FROM postulacion po
              WHERE po.id_usuario = u.id_usuario AND po.id_proyecto = rm.id_proyecto) AS postulacion_estado,
            (SELECT po.id_postulacion FROM postulacion po
              WHERE po.id_usuario = u.id_usuario AND po.id_proyecto = rm.id_proyecto) AS id_postulacion
     FROM resultado_matching rm JOIN usuario u ON u.id_usuario = rm.id_usuario
     WHERE rm.id_proyecto = $1
     ORDER BY rm.puntaje DESC, u.fecha_registro ASC`,
    [projectId]
  );
  return rows;
}

export async function countStudentMatches(userId) {
  const { rows } = await query(
    `SELECT count(*)::int AS total FROM resultado_matching rm
     JOIN proyecto p ON p.id_proyecto = rm.id_proyecto
     WHERE rm.id_usuario = $1 AND p.estado = 'ABIERTO'`,
    [userId]
  );
  return rows[0].total;
}
