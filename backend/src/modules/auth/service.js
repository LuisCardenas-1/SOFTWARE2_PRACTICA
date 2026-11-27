import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../middleware/errors.js';
import * as usersRepo from '../../repositories/users.repository.js';
import * as authRepo from '../../repositories/auth.repository.js';
import { setSession, deleteSession } from '../../adapters/redis.js';
import { record } from '../../adapters/audit.js';
import { enqueue } from '../../adapters/queue.js';
import { DOMINIO_UPTC, TIPOS_AUDITORIA } from '../../config/constants.js';

export function safeUser(u) {
  return {
    id: u.id_usuario,
    nombre: u.nombre,
    email: u.email,
    codigoEstudiantil: u.codigo_estudiantil,
    rol: u.rol,
    programa: u.programa,
    semestre: u.semestre,
    departamento: u.departamento,
    areaInvestigacion: u.area_investigacion,
    estado: u.estado,
    fechaRegistro: u.fecha_registro
  };
}

export async function register(data) {
  if (!data.email.endsWith(DOMINIO_UPTC)) {
    throw new AppError('DOMINIO_INVALIDO', 'El registro requiere un correo @uptc.edu.co', 400);
  }
  const existente = await usersRepo.findByEmail(data.email);
  if (existente) {
    throw new AppError('EMAIL_DUPLICADO', 'Ya existe una cuenta con ese correo', 409);
  }
  const contrasenaHash = await bcrypt.hash(data.contrasena, env.BCRYPT_ROUNDS);
  const usuario = await usersRepo.createUser({
    nombre: data.nombre,
    email: data.email,
    codigoEstudiantil: data.codigoEstudiantil,
    contrasenaHash,
    rol: data.rol,
    programa: data.programa,
    semestre: data.semestre,
    departamento: data.departamento,
    areaInvestigacion: data.areaInvestigacion
  });
  await record({
    usuario: usuario.email,
    tipo: TIPOS_AUDITORIA.REGISTRO,
    datos: { idUsuario: usuario.id_usuario, rol: usuario.rol }
  });
  return safeUser(usuario);
}

export async function login({ identificador, contrasena, recordarme }) {
  const usuario = await usersRepo.findByIdentificador(identificador);
  if (!usuario) {
    throw new AppError('CREDENCIALES_INVALIDAS', 'Correo o contraseña incorrectos', 401);
  }
  if (usuario.estado !== 'ACTIVO') {
    throw new AppError('USUARIO_INACTIVO', 'La cuenta está inactiva', 403);
  }
  const coincide = await bcrypt.compare(contrasena, usuario.contrasena_hash);
  if (!coincide) {
    throw new AppError('CREDENCIALES_INVALIDAS', 'Correo o contraseña incorrectos', 401);
  }

  const jti = crypto.randomUUID();
  const expiresIn = recordarme ? env.JWT_EXPIRES_IN : '1d';
  const token = jwt.sign(
    {
      sub: String(usuario.id_usuario),
      rol: usuario.rol,
      email: usuario.email,
      nombre: usuario.nombre,
      jti
    },
    env.JWT_SECRET,
    { expiresIn }
  );
  const ttl = recordarme ? 7 * 24 * 3600 : 24 * 3600;
  await setSession(jti, { userId: usuario.id_usuario, rol: usuario.rol }, ttl);
  await record({
    usuario: usuario.email,
    tipo: TIPOS_AUDITORIA.LOGIN,
    datos: { idUsuario: usuario.id_usuario }
  });
  return { token, usuario: safeUser(usuario) };
}

export async function logout(user) {
  await deleteSession(user.jti);
  await record({ usuario: user.email, tipo: TIPOS_AUDITORIA.LOGOUT, datos: { idUsuario: user.id } });
  return { mensaje: 'Sesión cerrada correctamente' };
}

export async function forgotPassword(email) {
  const usuario = await usersRepo.findByEmail(email);
  if (usuario) {
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expiraAt = new Date(Date.now() + 3600 * 1000);
    await authRepo.createResetToken(usuario.id_usuario, tokenHash, expiraAt);
    const enlace = `${env.FRONTEND_URL}/recuperar?token=${token}`;
    await enqueue('email:send', {
      to: email,
      subject: 'SPAMS — recuperación de contraseña',
      text: `Restablece tu contraseña con este enlace (válido 1 hora): ${enlace}`
    });
  }
  return { mensaje: 'Si el correo está registrado, enviamos un enlace de recuperación.' };
}

export async function resetPassword({ token, contrasena }) {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const registro = await authRepo.findValidResetToken(tokenHash);
  if (!registro) {
    throw new AppError('TOKEN_INVALIDO', 'El enlace es inválido o expiró', 400);
  }
  const contrasenaHash = await bcrypt.hash(contrasena, env.BCRYPT_ROUNDS);
  await usersRepo.updatePassword(registro.id_usuario, contrasenaHash);
  await authRepo.markResetUsed(registro.id_token);
  await record({
    usuario: String(registro.id_usuario),
    tipo: TIPOS_AUDITORIA.RESET_PASSWORD,
    datos: { idUsuario: registro.id_usuario }
  });
  return { mensaje: 'Contraseña actualizada correctamente' };
}

export async function me(userId) {
  const usuario = await usersRepo.findById(userId);
  if (!usuario) throw new AppError('NO_ENCONTRADO', 'Usuario no encontrado', 404);
  return safeUser(usuario);
}
