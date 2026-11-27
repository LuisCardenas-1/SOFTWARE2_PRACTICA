import { query } from '../db/pool.js';

export async function createResetToken(userId, tokenHash, expiraAt) {
  await query(
    'INSERT INTO password_reset_token (id_usuario, token_hash, expira_at) VALUES ($1,$2,$3)',
    [userId, tokenHash, expiraAt]
  );
}

export async function findValidResetToken(tokenHash) {
  const { rows } = await query(
    `SELECT id_token, id_usuario FROM password_reset_token
     WHERE token_hash = $1 AND usado = false AND expira_at > now()
     ORDER BY creado_at DESC LIMIT 1`,
    [tokenHash]
  );
  return rows[0] || null;
}

export async function markResetUsed(idToken) {
  await query('UPDATE password_reset_token SET usado = true WHERE id_token = $1', [idToken]);
}
