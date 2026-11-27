import { query } from '../db/pool.js';

export async function list(userId, unreadOnly = false) {
  const { rows } = await query(
    `SELECT id_notificacion, tipo, mensaje, leida, fecha FROM notificacion
     WHERE id_usuario = $1 ${unreadOnly ? 'AND leida = false' : ''}
     ORDER BY fecha DESC`,
    [userId]
  );
  return rows;
}

export async function countUnread(userId) {
  const { rows } = await query(
    'SELECT count(*)::int AS total FROM notificacion WHERE id_usuario = $1 AND leida = false',
    [userId]
  );
  return rows[0].total;
}

export async function markRead(id, userId) {
  const { rows } = await query(
    `UPDATE notificacion SET leida = true WHERE id_notificacion = $1 AND id_usuario = $2
     RETURNING id_notificacion, tipo, mensaje, leida, fecha`,
    [id, userId]
  );
  return rows[0] || null;
}

export async function create({ userId, tipo, mensaje }) {
  const { rows } = await query(
    `INSERT INTO notificacion (id_usuario, tipo, mensaje) VALUES ($1,$2,$3)
     RETURNING id_notificacion, tipo, mensaje, leida, fecha`,
    [userId, tipo, mensaje]
  );
  return rows[0];
}

export async function existsSimilar(userId, tipo, mensaje) {
  const { rows } = await query(
    'SELECT 1 FROM notificacion WHERE id_usuario = $1 AND tipo = $2 AND mensaje = $3 LIMIT 1',
    [userId, tipo, mensaje]
  );
  return rows.length > 0;
}
