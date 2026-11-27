import { query, withTransaction } from '../db/pool.js';

const REQUISITOS_JSON = `COALESCE(json_agg(json_build_object(
    'idCompetencia', rc.id_competencia, 'nombre', c.nombre, 'peso', rc.peso
  )) FILTER (WHERE rc.id_competencia IS NOT NULL), '[]') AS requisitos`;

export async function listOpen({ area = null, q = null, limit = 20, offset = 0 } = {}) {
  const params = [];
  let where = `p.estado = 'ABIERTO'`;
  if (area) {
    params.push(area);
    where += ` AND p.area = $${params.length}`;
  }
  if (q) {
    params.push(`%${q}%`);
    where += ` AND (p.titulo ILIKE $${params.length} OR p.descripcion ILIKE $${params.length})`;
  }
  params.push(limit);
  const lim = `$${params.length}`;
  params.push(offset);
  const off = `$${params.length}`;
  const { rows } = await query(
    `SELECT p.id_proyecto, p.titulo, p.descripcion, p.area, p.duracion_semanas, p.cupos,
            p.estado, p.fecha_publicacion, u.nombre AS docente, ${REQUISITOS_JSON}
     FROM proyecto p
     JOIN usuario u ON u.id_usuario = p.id_docente
     LEFT JOIN requisito_competencia rc ON rc.id_proyecto = p.id_proyecto
     LEFT JOIN competencia c ON c.id_competencia = rc.id_competencia
     WHERE ${where}
     GROUP BY p.id_proyecto, u.nombre
     ORDER BY p.fecha_publicacion DESC NULLS LAST
     LIMIT ${lim} OFFSET ${off}`,
    params
  );
  return rows;
}

export async function countOpen({ area = null, q = null } = {}) {
  const params = [];
  let where = `estado = 'ABIERTO'`;
  if (area) {
    params.push(area);
    where += ` AND area = $${params.length}`;
  }
  if (q) {
    params.push(`%${q}%`);
    where += ` AND (titulo ILIKE $${params.length} OR descripcion ILIKE $${params.length})`;
  }
  const { rows } = await query(`SELECT count(*)::int AS total FROM proyecto WHERE ${where}`, params);
  return rows[0].total;
}

export async function getById(id) {
  const { rows } = await query(
    `SELECT p.id_proyecto, p.titulo, p.descripcion, p.area, p.duracion_semanas, p.cupos,
            p.estado, p.fecha_publicacion, p.id_docente, u.nombre AS docente, ${REQUISITOS_JSON}
     FROM proyecto p
     JOIN usuario u ON u.id_usuario = p.id_docente
     LEFT JOIN requisito_competencia rc ON rc.id_proyecto = p.id_proyecto
     LEFT JOIN competencia c ON c.id_competencia = rc.id_competencia
     WHERE p.id_proyecto = $1
     GROUP BY p.id_proyecto, u.nombre`,
    [id]
  );
  return rows[0] || null;
}

export async function getRequisitos(projectId) {
  const { rows } = await query(
    `SELECT rc.id_competencia, rc.peso, c.nombre
     FROM requisito_competencia rc JOIN competencia c USING (id_competencia)
     WHERE rc.id_proyecto = $1 ORDER BY c.nombre`,
    [projectId]
  );
  return rows;
}

export async function getOwnerId(projectId) {
  const { rows } = await query('SELECT id_docente FROM proyecto WHERE id_proyecto = $1', [projectId]);
  return rows[0]?.id_docente ?? null;
}

export async function createProject(data, requisitos) {
  return withTransaction(async (client) => {
    const { rows } = await client.query(
      `INSERT INTO proyecto (id_docente, titulo, descripcion, area, duracion_semanas, cupos, estado, fecha_publicacion)
       VALUES ($1,$2,$3,$4,$5,$6,$7, CASE WHEN $7 = 'ABIERTO' THEN now() ELSE NULL END)
       RETURNING id_proyecto`,
      [
        data.idDocente,
        data.titulo,
        data.descripcion,
        data.area,
        data.duracionSemanas || null,
        data.cupos,
        data.estado || 'BORRADOR'
      ]
    );
    const id = rows[0].id_proyecto;
    for (const req of requisitos) {
      await client.query(
        'INSERT INTO requisito_competencia (id_proyecto, id_competencia, peso) VALUES ($1,$2,$3)',
        [id, req.idCompetencia, req.peso]
      );
    }
    return id;
  });
}

export async function updateProject(id, data, requisitos) {
  await withTransaction(async (client) => {
    const sets = [];
    const params = [id];
    const map = {
      titulo: data.titulo,
      descripcion: data.descripcion,
      area: data.area,
      duracion_semanas: data.duracionSemanas,
      cupos: data.cupos,
      estado: data.estado
    };
    for (const [column, value] of Object.entries(map)) {
      if (value !== undefined) {
        params.push(value);
        sets.push(`${column} = $${params.length}`);
      }
    }
    if (data.estado === 'ABIERTO') {
      sets.push('fecha_publicacion = COALESCE(fecha_publicacion, now())');
    }
    if (sets.length) {
      await client.query(`UPDATE proyecto SET ${sets.join(', ')} WHERE id_proyecto = $1`, params);
    }
    if (Array.isArray(requisitos)) {
      await client.query('DELETE FROM requisito_competencia WHERE id_proyecto = $1', [id]);
      for (const req of requisitos) {
        await client.query(
          'INSERT INTO requisito_competencia (id_proyecto, id_competencia, peso) VALUES ($1,$2,$3)',
          [id, req.idCompetencia, req.peso]
        );
      }
    }
  });
}

export async function listMine(docenteId) {
  const { rows } = await query(
    `SELECT p.id_proyecto, p.titulo, p.descripcion, p.area, p.duracion_semanas, p.cupos,
            p.estado, p.fecha_publicacion,
            u.nombre AS docente,
            (SELECT count(*)::int FROM resultado_matching rm WHERE rm.id_proyecto = p.id_proyecto) AS candidatos,
            (SELECT count(*)::int FROM postulacion po WHERE po.id_proyecto = p.id_proyecto) AS postulaciones,
            (SELECT count(*)::int FROM postulacion po WHERE po.id_proyecto = p.id_proyecto AND po.estado = 'ACEPTADA') AS aceptados,
            COALESCE((SELECT json_agg(json_build_object('idCompetencia', rc.id_competencia, 'nombre', c.nombre, 'peso', rc.peso))
              FROM requisito_competencia rc JOIN competencia c USING (id_competencia)
              WHERE rc.id_proyecto = p.id_proyecto), '[]') AS requisitos
     FROM proyecto p JOIN usuario u ON u.id_usuario = p.id_docente
     WHERE p.id_docente = $1
     ORDER BY p.fecha_publicacion DESC NULLS LAST, p.id_proyecto DESC`,
    [docenteId]
  );
  return rows;
}

export async function setEstado(id, estado) {
  await query('UPDATE proyecto SET estado = $2 WHERE id_proyecto = $1', [id, estado]);
}

export async function countAccepted(projectId) {
  const { rows } = await query(
    `SELECT count(*)::int AS total FROM postulacion WHERE id_proyecto = $1 AND estado = 'ACEPTADA'`,
    [projectId]
  );
  return rows[0].total;
}

export async function getOpenProjectsWithRequisitos() {
  const { rows } = await query(
    `SELECT p.id_proyecto, rc.id_competencia, rc.peso
     FROM proyecto p LEFT JOIN requisito_competencia rc ON rc.id_proyecto = p.id_proyecto
     WHERE p.estado = 'ABIERTO'`
  );
  return rows;
}

export async function listAll({ q = '', estado = null, limit = 20, offset = 0 }) {
  const params = [];
  let where = '1=1';
  if (q) {
    params.push(`%${q}%`);
    where += ` AND (p.titulo ILIKE $${params.length} OR p.area ILIKE $${params.length})`;
  }
  if (estado) {
    params.push(estado);
    where += ` AND p.estado = $${params.length}`;
  }
  params.push(limit);
  const lim = `$${params.length}`;
  params.push(offset);
  const off = `$${params.length}`;
  const { rows } = await query(
    `SELECT p.id_proyecto, p.titulo, p.area, p.estado, p.cupos, p.fecha_publicacion,
            u.nombre AS docente,
            (SELECT count(*)::int FROM postulacion po WHERE po.id_proyecto = p.id_proyecto) AS postulaciones
     FROM proyecto p JOIN usuario u ON u.id_usuario = p.id_docente
     WHERE ${where} ORDER BY p.id_proyecto DESC LIMIT ${lim} OFFSET ${off}`,
    params
  );
  return rows;
}
