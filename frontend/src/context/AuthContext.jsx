import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setToken } from '../services/api.js';

const AuthContext = createContext(null);

function limpiarAlmacenamiento() {
  localStorage.removeItem('spams_token');
  sessionStorage.removeItem('spams_token');
  setToken(null);
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const guardado = localStorage.getItem('spams_token') || sessionStorage.getItem('spams_token');
    if (!guardado) {
      setCargando(false);
      return;
    }
    setToken(guardado);
    api
      .get('/auth/me')
      .then((data) => setUsuario(data.usuario))
      .catch(() => {
        limpiarAlmacenamiento();
        setUsuario(null);
      })
      .finally(() => setCargando(false));
  }, []);

  useEffect(() => {
    const onUnauthorized = () => {
      limpiarAlmacenamiento();
      setUsuario(null);
    };
    window.addEventListener('spams:unauthorized', onUnauthorized);
    return () => window.removeEventListener('spams:unauthorized', onUnauthorized);
  }, []);

  const login = useCallback(async (identificador, contrasena, recordarme) => {
    const data = await api.post('/auth/login', { identificador, contrasena, recordarme });
    setToken(data.token);
    const storage = recordarme ? localStorage : sessionStorage;
    const otro = recordarme ? sessionStorage : localStorage;
    otro.removeItem('spams_token');
    storage.setItem('spams_token', data.token);
    setUsuario(data.usuario);
    return data.usuario;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      /* la sesión local se limpia igual */
    }
    limpiarAlmacenamiento();
    setUsuario(null);
  }, []);

  const refrescar = useCallback(async () => {
    const data = await api.get('/auth/me');
    setUsuario(data.usuario);
    return data.usuario;
  }, []);

  return (
    <AuthContext.Provider value={{ usuario, cargando, login, logout, refrescar }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
