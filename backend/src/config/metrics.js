import client from 'prom-client';

export const registry = new client.Registry();
client.collectDefaultMetrics({ register: registry });

export const httpDuration = new client.Histogram({
  name: 'spams_http_request_duration_seconds',
  help: 'Duración de las peticiones HTTP en segundos',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2, 5],
  registers: [registry]
});

export const httpRequests = new client.Counter({
  name: 'spams_http_requests_total',
  help: 'Total de peticiones HTTP',
  labelNames: ['method', 'route', 'status'],
  registers: [registry]
});

export const errorsTotal = new client.Counter({
  name: 'spams_errors_total',
  help: 'Total de respuestas de error',
  labelNames: ['code'],
  registers: [registry]
});

export const matchingDuration = new client.Histogram({
  name: 'spams_matching_duration_seconds',
  help: 'Duración del cálculo de matching en segundos',
  buckets: [0.001, 0.01, 0.05, 0.1, 0.5, 1, 5],
  registers: [registry]
});

export function metricsMiddleware(req, res, next) {
  const end = httpDuration.startTimer();
  res.on('finish', () => {
    const route = req.route?.path || req.baseUrl + (req.route?.path || '') || req.path;
    const labels = { method: req.method, route, status: String(res.statusCode) };
    end(labels);
    httpRequests.inc(labels);
    if (res.statusCode >= 400) errorsTotal.inc({ code: String(res.statusCode) });
  });
  next();
}
