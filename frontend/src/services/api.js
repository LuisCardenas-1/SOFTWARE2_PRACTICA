const BASE = import.meta.env.VITE_API_URL || '/api';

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
    data = null;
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
