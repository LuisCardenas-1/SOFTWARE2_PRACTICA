import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../services/api.js';
import { AuthShell } from '../../components/layout.jsx';
import { Button, Input } from '../../components/ui.jsx';

export default function Forgot() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const [email, setEmail] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const enviarCorreo = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMensaje(res.mensaje);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const cambiarContrasena = async (e) => {
    e.preventDefault();
    setError('');
    if (contrasena !== confirmar) {
      setError('Las contraseñas no coinciden');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password', { token, contrasena });
      setMensaje(res.mensaje);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <div className="auth-title">{token ? 'Nueva contraseña' : 'Recuperar contraseña'}</div>
      <div className="auth-sub">
        {token
          ? 'Define una nueva contraseña para tu cuenta.'
          : 'Te enviaremos un enlace de recuperación al correo registrado.'}
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {!mensaje && !token && (
        <form onSubmit={enviarCorreo}>
          <Input
            label="Correo institucional"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nombre@uptc.edu.co"
            required
          />
          <Button type="submit" className="btn-block" disabled={loading}>
            {loading ? 'Enviando…' : 'ENVIAR ENLACE'}
          </Button>
        </form>
      )}
      {!mensaje && token && (
        <form onSubmit={cambiarContrasena}>
          <Input
            label="Nueva contraseña"
            type="password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            hint="Mínimo 8 caracteres"
            required
          />
          <Input
            label="Confirmar contraseña"
            type="password"
            value={confirmar}
            onChange={(e) => setConfirmar(e.target.value)}
            required
          />
          <Button type="submit" className="btn-block" disabled={loading}>
            {loading ? 'Guardando…' : 'CAMBIAR CONTRASEÑA'}
          </Button>
        </form>
      )}
      <div className="auth-links">
        <Link to="/login">Volver a iniciar sesión</Link>
      </div>
    </AuthShell>
  );
}
