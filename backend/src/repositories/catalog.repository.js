import { query } from '../db/pool.js';

export async function listCompetencias({ q = '', onlyActive = true }) {
  const params = [];
  let where = onlyActive ? `estado = 'ACTIVA'` : '1=1';
  if (q) {
    params.push(`%${q}%`);
    where += ` AND (nombre ILIKE $${params.length} OR categoria ILIKE $${params.length})`;
  }
  const { rows } = await query(
    `SELECT id_competencia, nombre, categoria, descripcion, estado
     FROM competencia WHERE ${where} ORDER BY nombre`,
    params
  );
  return rows;
}

export async function listIntereses() {
  const { rows } = await query('SELECT id_interes, nombre FROM interes ORDER BY nombre');
  return rows;
}

export async function getCompetencia(id) {
  const { rows } = await query(
    'SELECT id_competencia, nombre, categoria, descripcion, estado FROM competencia WHERE id_competencia = $1',
    [id]
  );
  return rows[0] || null;
}

export async function createCompetencia({ nombre, categoria, descripcion }) {
  const { rows } = await query(
    `INSERT INTO competencia (nombre, categoria, descripcion) VALUES ($1,$2,$3)
     RETURNING id_competencia, nombre, categoria, descripcion, estado`,
    [nombre, categoria, descripcion || null]
  );
  return rows[0];
}

export async function updateCompetencia(id, { nombre, categoria, descripcion, estado }) {
  const { rows } = await query(
    `UPDATE competencia SET
       nombre = COALESCE($2, nombre),
       categoria = COALESCE($3, categoria),
       descripcion = COALESCE($4, descripcion),
       estado = COALESCE($5, estado)
     WHERE id_competencia = $1
     RETURNING id_competencia, nombre, categoria, descripcion, estado`,
    [id, nombre ?? null, categoria ?? null, descripcion ?? null, estado ?? null]
  );
  return rows[0] || null;
}

export async function findByName(nombre) {
  const { rows } = await query('SELECT id_competencia, nombre, estado FROM competencia WHERE nombre = $1', [
    nombre
  ]);
  return rows[0] || null;
}
