import { AppError } from './errors.js';

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(new AppError('NO_AUTENTICADO', 'No autenticado', 401));
    if (!roles.includes(req.user.rol)) {
      return next(new AppError('SIN_PERMISO', 'No tienes permiso para esta acción', 403));
    }
    return next();
  };
}
