import { query, withTransaction } from '../db/pool.js';

const PUBLIC_FIELDS = `id_usuario, nombre, email, codigo_estudiantil, rol, programa, semestre,
  departamento, area_investigacion, estado, consentimiento_datos_at, fecha_registro`;

export async function findByEmail(email) {
  const { rows } = await query(`SELECT ${PUBLIC_FIELDS}, contrasena_hash FROM usuario WHERE email = $1`, [
    email
  ]);
  return rows[0] || null;
}

export async function findById(id) {
  const { rows } = await query(`SELECT ${PUBLIC_FIELDS} FROM usuario WHERE id_usuario = $1`, [id]);
  return rows[0] || null;
}

export async function findByIdentificador(identificador) {
  const { rows } = await query(
    `SELECT ${PUBLIC_FIELDS}, contrasena_hash FROM usuario
     WHERE email = $1 OR codigo_estudiantil = $1`,
    [identificador]
  );
  return rows[0] || null;
}

export async function createUser(data) {
  const { rows } = await query(
    `INSERT INTO usuario (nombre, email, codigo_estudiantil, contrasena_hash, rol, programa, semestre,
        departamento, area_investigacion, consentimiento_datos_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9, now())
     RETURNING ${PUBLIC_FIELDS}`,
    [
      data.nombre,
      data.email,
      data.codigoEstudiantil || null,
      data.contrasenaHash,
      data.rol,
      data.programa || null,
      data.semestre || null,
      data.departamento || null,
      data.areaInvestigacion || null
    ]
  );
  return rows[0];
}

export async function updatePassword(id, hash) {
  await query('UPDATE usuario SET contrasena_hash = $2 WHERE id_usuario = $1', [id, hash]);
}

export async function listUsers({ q = '', rol = null, limit = 20, offset = 0 }) {
  const params = [];
  let where = '1=1';
  if (q) {
    params.push(`%${q}%`);
    where += ` AND (nombre ILIKE $${params.length} OR email ILIKE $${params.length} OR codigo_estudiantil ILIKE $${params.length})`;
  }
  if (rol) {
    params.push(rol);
    where += ` AND rol = $${params.length}`;
  }
  params.push(limit);
  const lim = `$${params.length}`;
  params.push(offset);
  const off = `$${params.length}`;
  const { rows } = await query(
    `SELECT ${PUBLIC_FIELDS} FROM usuario WHERE ${where}
     ORDER BY fecha_registro DESC LIMIT ${lim} OFFSET ${off}`,
    params
  );
  return rows;
}

export async function countUsers({ q = '', rol = null }) {
  const params = [];
  let where = '1=1';
  if (q) {
    params.push(`%${q}%`);
    where += ` AND (nombre ILIKE $${params.length} OR email ILIKE $${params.length} OR codigo_estudiantil ILIKE $${params.length})`;
  }
  if (rol) {
    params.push(rol);
    where += ` AND rol = $${params.length}`;
  }
  const { rows } = await query(`SELECT count(*)::int AS total FROM usuario WHERE ${where}`, params);
  return rows[0].total;
}

export async function updateUser(id, fields) {
  const sets = [];
  const params = [id];
  const map = {
    nombre: fields.nombre,
    rol: fields.rol,
    estado: fields.estado,
    programa: fields.programa,
    semestre: fields.semestre,
    departamento: fields.departamento,
    area_investigacion: fields.areaInvestigacion
  };
  for (const [column, value] of Object.entries(map)) {
    if (value !== undefined) {
      params.push(value);
      sets.push(`${column} = $${params.length}`);
    }
  }
  if (!sets.length) return findById(id);
  const { rows } = await query(
    `UPDATE usuario SET ${sets.join(', ')} WHERE id_usuario = $1 RETURNING ${PUBLIC_FIELDS}`,
    params
  );
  return rows[0] || null;
}

export async function countAdmins() {
  const { rows } = await query(
    `SELECT count(*)::int AS total FROM usuario WHERE rol = 'ADMINISTRADOR' AND estado = 'ACTIVO'`
  );
  return rows[0].total;
}

export async function getCompetenciasUsuario(userId) {
  const { rows } = await query(
    `SELECT uc.id_competencia, c.nombre, c.categoria, uc.nivel_dominio
     FROM usuario_competencia uc JOIN competencia c USING (id_competencia)
     WHERE uc.id_usuario = $1 ORDER BY c.nombre`,
    [userId]
  );
  return rows;
}

export async function getInteresesUsuario(userId) {
  const { rows } = await query(
    `SELECT i.id_interes, i.nombre FROM usuario_interes ui JOIN interes i USING (id_interes)
     WHERE ui.id_usuario = $1 ORDER BY i.nombre`,
    [userId]
  );
  return rows;
}

export async function getProfileData(userId) {
  const usuario = await findById(userId);
  if (!usuario) return null;
  const competencias = await getCompetenciasUsuario(userId);
  const intereses = await getInteresesUsuario(userId);
  return { usuario, competencias, intereses };
}

export async function saveProfile(userId, data) {
  await withTransaction(async (client) => {
    const sets = [];
    const params = [userId];
    if (data.nombre !== undefined) {
      params.push(data.nombre);
      sets.push(`nombre = $${params.length}`);
    }
    if (data.programa !== undefined) {
      params.push(data.programa);
      sets.push(`programa = $${params.length}`);
    }
    if (data.semestre !== undefined) {
      params.push(data.semestre);
      sets.push(`semestre = $${params.length}`);
    }
    if (sets.length) {
      await client.query(`UPDATE usuario SET ${sets.join(', ')} WHERE id_usuario = $1`, params);
    }
    if (Array.isArray(data.competencias)) {
      await client.query('DELETE FROM usuario_competencia WHERE id_usuario = $1', [userId]);
      for (const comp of data.competencias) {
        await client.query(
          'INSERT INTO usuario_competencia (id_usuario, id_competencia, nivel_dominio) VALUES ($1,$2,$3)',
          [userId, comp.idCompetencia, comp.nivel]
        );
      }
    }
    if (Array.isArray(data.intereses)) {
      await client.query('DELETE FROM usuario_interes WHERE id_usuario = $1', [userId]);
      for (const idInteres of data.intereses) {
        await client.query(
          'INSERT INTO usuario_interes (id_usuario, id_interes) VALUES ($1,$2) ON CONFLICT DO NOTHING',
          [userId, idInteres]
        );
      }
    }
  });
}

export async function getActiveStudentIds() {
  const { rows } = await query(
    `SELECT id_usuario FROM usuario WHERE rol = 'ESTUDIANTE' AND estado = 'ACTIVO'`
  );
  return rows.map((r) => r.id_usuario);
}

export async function getActiveStudentsWithCompetencias() {
  const { rows: students } = await query(
    `SELECT id_usuario FROM usuario WHERE rol = 'ESTUDIANTE' AND estado = 'ACTIVO'`
  );
  const { rows: comps } = await query(
    `SELECT id_usuario, id_competencia, nivel_dominio FROM usuario_competencia`
  );
  return { students, comps };
}

export async function setInactivo(id) {
  await query(`UPDATE usuario SET estado = 'INACTIVO' WHERE id_usuario = $1`, [id]);
}
