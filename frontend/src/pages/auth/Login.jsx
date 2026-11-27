import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { homeForRole } from '../../services/roles.js';
import { AuthShell } from '../../components/layout.jsx';
import { Button, Input } from '../../components/ui.jsx';

export default function Login() {
  const { login, usuario } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ identificador: '', contrasena: '', recordarme: false });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (usuario) return <Navigate to={homeForRole(usuario.rol)} replace />;

  const cambiar = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const u = await login(form.identificador.trim(), form.contrasena, form.recordarme);
      navigate(homeForRole(u.rol));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <div className="auth-title">Iniciar sesión</div>
      <div className="auth-sub">Accede con tu correo institucional o código estudiantil.</div>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={enviar}>
        <Input
          label="Correo o código estudiantil"
          name="identificador"
          value={form.identificador}
          onChange={cambiar}
          placeholder="estudiante@uptc.edu.co"
          autoComplete="username"
          required
        />
        <Input
          label="Contraseña"
          name="contrasena"
          type="password"
          value={form.contrasena}
          onChange={cambiar}
          placeholder="••••••••"
          autoComplete="current-password"
          required
        />
        <div className="row-between" style={{ marginBottom: '1rem' }}>
          <label className="row" style={{ gap: '0.4rem', fontSize: '0.82rem', color: 'var(--muted)' }}>
            <input
              type="checkbox"
              name="recordarme"
              checked={form.recordarme}
              onChange={cambiar}
            />
            Recordarme
          </label>
          <Link to="/recuperar" style={{ fontSize: '0.82rem' }}>
            ¿Olvidó su contraseña?
          </Link>
        </div>
        <Button type="submit" className="btn-block" disabled={loading}>
          {loading ? 'Ingresando…' : 'INGRESAR'}
        </Button>
      </form>
      <div className="auth-links">
        <span className="muted">¿No tienes cuenta?</span>
        <Link to="/registro">Registrarse</Link>
      </div>
      <div className="demo-box">
        <strong>Cuentas demo</strong> (contraseña <code>Spams2026*</code>):
        <br />
        Estudiante <code>camilo@uptc.edu.co</code> · Docente <code>perez@uptc.edu.co</code> ·
        Admin <code>admin@uptc.edu.co</code>
      </div>
    </AuthShell>
  );
}
