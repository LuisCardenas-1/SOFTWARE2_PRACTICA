import http from 'k6/http';
import { check, sleep } from 'k6';

// Ejecutar la API con un límite alto para la prueba, por ejemplo:
//   RATE_LIMIT_MAX=100000 npm start
// y luego: k6 run loadtest/k6.js
export const options = {
  stages: [
    { duration: '20s', target: 20 },
    { duration: '40s', target: 50 },
    { duration: '20s', target: 0 }
  ],
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<1500']
  }
};

const BASE = __ENV.BASE_URL || 'http://localhost:4000/api';
const EMAIL = __ENV.STUDENT_EMAIL || 'camilo@uptc.edu.co';
const PASSWORD = __ENV.STUDENT_PASSWORD || 'Spams2026*';

export function setup() {
  const res = http.post(
    `${BASE}/auth/login`,
    JSON.stringify({ identificador: EMAIL, contrasena: PASSWORD, recordarme: true }),
    { headers: { 'Content-Type': 'application/json' } }
  );
  check(res, { 'login 200': (r) => r.status === 200 });
  const body = res.json();
  return { token: body.token, id: body.usuario.id };
}

export default function (data) {
  const headers = { Authorization: `Bearer ${data.token}` };

  const proyectos = http.get(`${BASE}/projects`, { headers });
  check(proyectos, { 'proyectos 200': (r) => r.status === 200 });

  const matches = http.get(`${BASE}/matches/student/${data.id}`, { headers });
  check(matches, { 'matches 200': (r) => r.status === 200 });

  const notificaciones = http.get(`${BASE}/notifications?unread=true`, { headers });
  check(notificaciones, { 'notificaciones 200': (r) => r.status === 200 });

  sleep(1);
}
