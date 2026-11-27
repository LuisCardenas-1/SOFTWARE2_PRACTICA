import { query } from '../db/pool.js';

export async function findExisting(userId, projectId) {
  const { rows } = await query(
    'SELECT id_postulacion, estado FROM postulacion WHERE id_usuario = $1 AND id_proyecto = $2',
    [userId, projectId]
  );
  return rows[0] || null;
}

export async function create(userId, projectId) {
  const { rows } = await query(
    `INSERT INTO postulacion (id_usuario, id_proyecto) VALUES ($1,$2)
     RETURNING id_postulacion, id_usuario, id_proyecto, estado, fecha_postulacion`,
    [userId, projectId]
  );
  return rows[0];
}

export async function getById(id) {
  const { rows } = await query(
    `SELECT po.id_postulacion, po.id_usuario, po.id_proyecto, po.estado, po.fecha_postulacion,
            po.fecha_actualizacion, p.titulo, p.id_docente
     FROM postulacion po JOIN proyecto p ON p.id_proyecto = po.id_proyecto
     WHERE po.id_postulacion = $1`,
    [id]
  );
  return rows[0] || null;
}

export async function getProjectOwner(projectId) {
  const { rows } = await query('SELECT id_docente FROM proyecto WHERE id_proyecto = $1', [projectId]);
  return rows[0]?.id_docente ?? null;
}

export async function listMine(userId) {
  const { rows } = await query(
    `SELECT po.id_postulacion, po.estado, po.fecha_postulacion, po.fecha_actualizacion,
            p.id_proyecto, p.titulo, p.area, p.estado AS proyecto_estado, u.nombre AS docente
     FROM postulacion po
     JOIN proyecto p ON p.id_proyecto = po.id_proyecto
     JOIN usuario u ON u.id_usuario = p.id_docente
     WHERE po.id_usuario = $1
     ORDER BY po.fecha_postulacion DESC`,
    [userId]
  );
  return rows;
}

export async function listByProject(projectId) {
  const { rows } = await query(
    `SELECT po.id_postulacion, po.estado, po.fecha_postulacion,
            u.id_usuario, u.nombre, u.email, u.programa, u.semestre,
            (SELECT rm.puntaje FROM resultado_matching rm
              WHERE rm.id_usuario = u.id_usuario AND rm.id_proyecto = po.id_proyecto) AS puntaje
     FROM postulacion po JOIN usuario u ON u.id_usuario = po.id_usuario
     WHERE po.id_proyecto = $1
     ORDER BY po.fecha_postulacion DESC`,
    [projectId]
  );
  return rows;
}

export async function updateEstado(id, estado) {
  await query(
    'UPDATE postulacion SET estado = $2, fecha_actualizacion = now() WHERE id_postulacion = $1',
    [id, estado]
  );
}

export async function updateProjectEstado(projectId, estado) {
  await query('UPDATE proyecto SET estado = $2 WHERE id_proyecto = $1', [projectId, estado]);
}
