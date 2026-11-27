export class AppError extends Error {
  constructor(code, message, status = 400, details = []) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function notFound(req, res) {
  res.status(404).json({
    error: { code: 'NO_ENCONTRADO', message: 'Recurso no encontrado', details: [] }
  });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({
      error: { code: err.code, message: err.message, details: err.details }
    });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: { code: 'JSON_INVALIDO', message: 'El cuerpo de la petición no es JSON válido', details: [] }
    });
  }
  console.error('Error no controlado:', err.message);
  return res.status(500).json({
    error: { code: 'ERROR_INTERNO', message: 'Ocurrió un error inesperado', details: [] }
  });
}

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
