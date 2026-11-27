import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { env } from '../../config/env.js';
import { AppError } from '../../middleware/errors.js';
import * as usersRepo from '../../repositories/users.repository.js';
import * as catalogRepo from '../../repositories/catalog.repository.js';
import * as projectsRepo from '../../repositories/projects.repository.js';
import { record } from '../../adapters/audit.js';
import { TIPOS_AUDITORIA } from '../../config/constants.js';

export async function listUsers({ q, rol, page = 1, limit = 20 }) {
  const offset = (page - 1) * limit;
  const [data, total] = await Promise.all([
    usersRepo.listUsers({ q, rol, limit, offset }),
    usersRepo.countUsers({ q, rol })
  ]);
  return { data, pagination: { page, limit, total } };
}

export async function createUser(data, adminId) {
  const existente = await usersRepo.findByEmail(data.email);
  if (existente) throw new AppError('EMAIL_DUPLICADO', 'Ya existe una cuenta con ese correo', 409);
  const contrasena = data.contrasena || crypto.randomBytes(6).toString('base64url') + 'A1*';
  const contrasenaHash = await bcrypt.hash(contrasena, env.BCRYPT_ROUNDS);
  const usuario = await usersRepo.createUser({ ...data, contrasenaHash });
  await record({
    usuario: String(adminId),
    tipo: TIPOS_AUDITORIA.CAMBIO_ROL,
    datos: { accion: 'CREAR_USUARIO', idUsuario: usuario.id_usuario, rol: usuario.rol }
  });
  return { usuario, contrasenaTemporal: data.contrasena ? undefined : contrasena };
}

async function protegerUltimoAdmin(targetId, nuevoRol) {
  const target = await usersRepo.findById(targetId);
  if (!target) throw new AppError('NO_ENCONTRADO', 'Usuario no encontrado', 404);
  if (target.rol === 'ADMINISTRADOR' && nuevoRol && nuevoRol !== 'ADMINISTRADOR') {
    const admins = await usersRepo.countAdmins();
    if (admins <= 1) {
      throw new AppError('ULTIMO_ADMIN', 'No puedes quitar el rol al último administrador', 400);
    }
  }
  return target;
}

export async function updateUser(id, data, adminId) {
  await protegerUltimoAdmin(id, data.rol);
  const usuario = await usersRepo.updateUser(id, data);
  if (!usuario) throw new AppError('NO_ENCONTRADO', 'Usuario no encontrado', 404);
  await record({
    usuario: String(adminId),
    tipo: TIPOS_AUDITORIA.CAMBIO_ROL,
    datos: { accion: 'ACTUALIZAR_USUARIO', idUsuario: id, cambios: Object.keys(data) }
  });
  return usuario;
}

export async function deactivateUser(id, adminId) {
  await protegerUltimoAdmin(id, 'INACTIVO');
  await usersRepo.setInactivo(id);
  await record({
    usuario: String(adminId),
    tipo: TIPOS_AUDITORIA.CAMBIO_ROL,
    datos: { accion: 'DESACTIVAR_USUARIO', idUsuario: id }
  });
  return { mensaje: 'Usuario desactivado' };
}

export async function resetPassword(id, data, adminId) {
  const usuario = await usersRepo.findById(id);
  if (!usuario) throw new AppError('NO_ENCONTRADO', 'Usuario no encontrado', 404);
  const temporal = data.contrasena || crypto.randomBytes(6).toString('base64url') + 'A1*';
  const hash = await bcrypt.hash(temporal, env.BCRYPT_ROUNDS);
  await usersRepo.updatePassword(id, hash);
  await record({
    usuario: String(adminId),
    tipo: TIPOS_AUDITORIA.CAMBIO_ROL,
    datos: { accion: 'RESET_PASSWORD', idUsuario: id }
  });
  return { mensaje: 'Contraseña restablecida', contrasenaTemporal: data.contrasena ? undefined : temporal };
}

export async function listCatalog(q) {
  return catalogRepo.listCompetencias({ q, onlyActive: false });
}

export async function listProjects({ q, estado, page = 1, limit = 20 }) {
  const offset = (page - 1) * limit;
  return projectsRepo.listAll({ q, estado, limit, offset });
}

export async function createCompetencia(data, adminId) {
  const competencia = await catalogRepo.createCompetencia(data);
  await record({
    usuario: String(adminId),
    tipo: TIPOS_AUDITORIA.CATALOGO,
    datos: { accion: 'CREAR', idCompetencia: competencia.id_competencia }
  });
  return competencia;
}

export async function updateCompetencia(id, data, adminId) {
  const competencia = await catalogRepo.updateCompetencia(id, data);
  if (!competencia) throw new AppError('NO_ENCONTRADO', 'Competencia no encontrada', 404);
  await record({
    usuario: String(adminId),
    tipo: TIPOS_AUDITORIA.CATALOGO,
    datos: { accion: 'ACTUALIZAR', idCompetencia: id }
  });
  return competencia;
}

export async function deactivateCompetencia(id, adminId) {
  const competencia = await catalogRepo.updateCompetencia(id, { estado: 'INACTIVA' });
  if (!competencia) throw new AppError('NO_ENCONTRADO', 'Competencia no encontrada', 404);
  await record({
    usuario: String(adminId),
    tipo: TIPOS_AUDITORIA.CATALOGO,
    datos: { accion: 'DESACTIVAR', idCompetencia: id }
  });
  return competencia;
}
