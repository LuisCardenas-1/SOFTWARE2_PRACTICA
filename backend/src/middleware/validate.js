import { AppError } from './errors.js';

export function validate(schemas) {
  return (req, _res, next) => {
    try {
      if (schemas.body) req.body = schemas.body.parse(req.body);
      if (schemas.query) req.queryValidated = schemas.query.parse(req.query);
      if (schemas.params) req.params = schemas.params.parse(req.params);
      next();
    } catch (err) {
      if (err?.issues) {
        const details = err.issues.map((issue) => ({
          campo: issue.path.join('.'),
          mensaje: issue.message
        }));
        return next(new AppError('VALIDACION', 'Datos inválidos', 400, details));
      }
      next(err);
    }
  };
}
