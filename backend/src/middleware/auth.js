import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from './errors.js';
import { getSession, redisAvailable } from '../adapters/redis.js';

export async function authenticate(req, _res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new AppError('NO_AUTENTICADO', 'Token de autenticación requerido', 401);
    }

    let payload;
    try {
      payload = jwt.verify(token, env.JWT_SECRET);
    } catch {
      throw new AppError('TOKEN_INVALIDO', 'Token inválido o expirado', 401);
    }

    const session = await getSession(payload.jti);
    if (!session && redisAvailable()) {
      throw new AppError('SESION_REVOCADA', 'La sesión fue revocada', 401);
    }

    req.user = {
      id: payload.sub,
      rol: payload.rol,
      email: payload.email,
      nombre: payload.nombre,
      jti: payload.jti
    };
    next();
  } catch (err) {
    next(err);
  }
}
