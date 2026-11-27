import { AppError } from '../../middleware/errors.js';
import * as applicationsRepo from '../../repositories/applications.repository.js';
import * as projectsRepo from '../../repositories/projects.repository.js';
import * as usersRepo from '../../repositories/users.repository.js';
import * as notificationsRepo from '../../repositories/notifications.repository.js';
import { enqueue } from '../../adapters/queue.js';
import { record } from '../../adapters/audit.js';
import { delByPrefix } from '../../adapters/redis.js';
import { NOTIF_TIPOS, TIPOS_AUDITORIA } from '../../config/constants.js';

async function notificar(usuarioId, tipo, mensaje) {
  if (!usuarioId) return;
  await notificationsRepo.create({ userId: usuarioId, tipo, mensaje });
  const usuario = await usersRepo.findById(usuarioId);
  if (usuario?.email) {
    await enqueue('email:send', { to: usuario.email, subject: 'SPAMS — notificación', text: mensaje });
  }
}

export async function apply(studentId, { idProyecto }) {
  const proyecto = await projectsRepo.getById(idProyecto);
  if (!proyecto) throw new AppError('NO_ENCONTRADO', 'Proyecto no encontrado', 404);
  if (proyecto.estado !== 'ABIERTO') {
    throw new AppError('PROYECTO_CERRADO', 'El proyecto no está abierto a postulaciones', 409);
  }
  const aceptadas = await projectsRepo.countAccepted(idProyecto);
  if (aceptadas >= proyecto.cupos) {
    throw new AppError('SIN_CUPOS', 'El proyecto ya no tiene cupos disponibles', 409);
  }
  const existente = await applicationsRepo.findExisting(studentId, idProyecto);
  if (existente) {
    throw new AppError('YA_POSTULADO', 'Ya te postulaste a este proyecto', 409);
  }
  const postulacion = await applicationsRepo.create(studentId, idProyecto);
  await delByPrefix('ranking:proyecto:');
  await record({
    usuario: String(studentId),
    tipo: TIPOS_AUDITORIA.POSTULACION,
    datos: { idProyecto, idPostulacion: postulacion.id_postulacion }
  });
  const estudiante = await usersRepo.findById(studentId);
  await notificar(
    proyecto.id_docente,
    NOTIF_TIPOS.NUEVA_POSTULACION,
    `${estudiante?.nombre || 'Un estudiante'} se postuló al proyecto "${proyecto.titulo}".`
  );
  return postulacion;
}

export async function listMine(studentId) {
  return applicationsRepo.listMine(studentId);
}

export async function listByProject(projectId, docenteId) {
  const ownerId = await applicationsRepo.getProjectOwner(projectId);
  if (ownerId === null) throw new AppError('NO_ENCONTRADO', 'Proyecto no encontrado', 404);
  if (String(ownerId) !== String(docenteId)) {
    throw new AppError('SIN_PERMISO', 'Solo puedes ver postulaciones de tus proyectos', 403);
  }
  return applicationsRepo.listByProject(projectId);
}

export async function updateEstado(applicationId, docenteId, estado) {
  const postulacion = await applicationsRepo.getById(applicationId);
  if (!postulacion) throw new AppError('NO_ENCONTRADO', 'Postulación no encontrada', 404);
  if (String(postulacion.id_docente) !== String(docenteId)) {
    throw new AppError('SIN_PERMISO', 'Solo el docente dueño puede cambiar el estado', 403);
  }

  if (estado === 'ACEPTADA') {
    const proyecto = await projectsRepo.getById(postulacion.id_proyecto);
    const aceptadas = await projectsRepo.countAccepted(postulacion.id_proyecto);
    if (aceptadas >= proyecto.cupos) {
      throw new AppError('SIN_CUPOS', 'El proyecto ya no tiene cupos disponibles', 409);
    }
    await applicationsRepo.updateEstado(applicationId, estado);
    if (aceptadas + 1 >= proyecto.cupos) {
      await applicationsRepo.updateProjectEstado(postulacion.id_proyecto, 'CERRADO');
    }
  } else {
    await applicationsRepo.updateEstado(applicationId, estado);
  }

  await delByPrefix('ranking:proyecto:');
  await record({
    usuario: String(docenteId),
    tipo: TIPOS_AUDITORIA.CAMBIO_ESTADO,
    datos: { idPostulacion: applicationId, estado, idProyecto: postulacion.id_proyecto }
  });
  const etiquetas = {
    ACEPTADA: 'aceptada',
    RECHAZADA: 'rechazada',
    EN_REVISION: 'puesta en revisión'
  };
  await notificar(
    postulacion.id_usuario,
    NOTIF_TIPOS.CAMBIO_ESTADO,
    `Tu postulación al proyecto "${postulacion.titulo}" fue ${etiquetas[estado]}.`
  );
  return applicationsRepo.getById(applicationId);
}
