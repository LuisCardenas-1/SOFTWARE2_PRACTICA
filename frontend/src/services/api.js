const configuredBase = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '') || '';
const BASE = configuredBase.endsWith('/api') ? configuredBase : `${configuredBase}/api`;

let token = null;

export function setToken(nuevoToken) {
  token = nuevoToken;
}

export function getToken() {
  return token;
}

function headers() {
  const h = { 'Content-Type': 'application/json' };
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

async function handle(res) {
  const texto = await res.text();
  let data = null;
  try {
    data = texto ? JSON.parse(texto) : null;
  } catch {
    const error = new Error('La API no devolvió JSON. Verifica la conexión con el servidor.');
    error.code = 'RESPUESTA_API_INVALIDA';
    error.status = res.status;
    throw error;
  }
  if (!res.ok) {
    const error = new Error(data?.error?.message || 'Ocurrió un error inesperado');
    error.code = data?.error?.code;
    error.status = res.status;
    error.details = data?.error?.details || [];
    if (res.status === 401) {
      window.dispatchEvent(new Event('spams:unauthorized'));
    }
    throw error;
  }
  return data;
}

export const api = {
  get(path) {
    return fetch(BASE + path, { headers: headers() }).then(handle);
  },
  post(path, body) {
    return fetch(BASE + path, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify(body || {})
    }).then(handle);
  },
  put(path, body) {
    return fetch(BASE + path, {
      method: 'PUT',
      headers: headers(),
      body: JSON.stringify(body || {})
    }).then(handle);
  },
  del(path) {
    return fetch(BASE + path, { method: 'DELETE', headers: headers() }).then(handle);
  }
};
