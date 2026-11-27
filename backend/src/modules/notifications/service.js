import { AppError } from '../../middleware/errors.js';
import * as notificationsRepo from '../../repositories/notifications.repository.js';

export async function list(userId, { unread } = {}) {
  const data = await notificationsRepo.list(userId, unread === 'true');
  const noLeidas = await notificationsRepo.countUnread(userId);
  return { data, noLeidas };
}

export async function markRead(id, userId) {
  const notificacion = await notificationsRepo.markRead(id, userId);
  if (!notificacion) throw new AppError('NO_ENCONTRADO', 'Notificación no encontrada', 404);
  return notificacion;
}
