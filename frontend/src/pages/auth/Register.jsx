import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { homeForRole } from '../../services/roles.js';
import { api } from '../../services/api.js';
import { AuthShell } from '../../components/layout.jsx';
import { Button, Input, Select } from '../../components/ui.jsx';

const inicial = {
  nombre: '',
  email: '',
  contrasena: '',
  rol: 'ESTUDIANTE',
  codigoEstudiantil: '',
  programa: '',
  semestre: '',
  departamento: '',
  areaInvestigacion: '',
  consentimiento: false
};

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(inicial);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const cambiar = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email.endsWith('@uptc.edu.co')) {
      setError('Debes registrarte con un correo @uptc.edu.co');
      return;
    }
    if (!form.consentimiento) {
      setError('Debes aceptar el tratamiento de datos personales (Ley 1581 de 2012)');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        nombre: form.nombre,
        email: form.email,
        contrasena: form.contrasena,
        rol: form.rol,
        consentimiento: true,
        programa: form.programa || undefined,
        codigoEstudiantil: form.codigoEstudiantil || undefined,
        semestre: form.semestre ? Number(form.semestre) : undefined,
        departamento: form.departamento || undefined,
        areaInvestigacion: form.areaInvestigacion || undefined
      };
      await api.post('/auth/register', payload);
      const usuario = await login(form.email, form.contrasena, false);
      navigate(homeForRole(usuario.rol));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <div className="auth-title">Crear cuenta</div>
      <div className="auth-sub">Solo correos institucionales @uptc.edu.co.</div>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={enviar}>
        <Input label="Nombre completo" name="nombre" value={form.nombre} onChange={cambiar} required />
        <Input
          label="Correo institucional"
          name="email"
          type="email"
          value={form.email}
          onChange={cambiar}
          placeholder="nombre@uptc.edu.co"
          required
        />
        <Input
          label="Contraseña"
          name="contrasena"
          type="password"
          value={form.contrasena}
          onChange={cambiar}
          hint="Mínimo 8 caracteres"
          required
        />
        <Select label="Rol" name="rol" value={form.rol} onChange={cambiar}>
          <option value="ESTUDIANTE">Estudiante</option>
          <option value="DOCENTE">Docente</option>
        </Select>
        {form.rol === 'ESTUDIANTE' ? (
          <div className="form-grid">
            <Input
              label="Código estudiantil"
              name="codigoEstudiantil"
              value={form.codigoEstudiantil}
              onChange={cambiar}
            />
            <Input
              label="Semestre"
              name="semestre"
              type="number"
              min="1"
              max="12"
              value={form.semestre}
              onChange={cambiar}
            />
            <div className="full">
              <Input label="Programa" name="programa" value={form.programa} onChange={cambiar} />
            </div>
          </div>
        ) : (
          <div className="form-grid">
            <Input
              label="Departamento"
              name="departamento"
              value={form.departamento}
              onChange={cambiar}
            />
            <Input
              label="Área de investigación"
              name="areaInvestigacion"
              value={form.areaInvestigacion}
              onChange={cambiar}
            />
          </div>
        )}
        <label className="checkbox">
          <input
            type="checkbox"
            name="consentimiento"
            checked={form.consentimiento}
            onChange={cambiar}
          />
          Acepto el tratamiento de mis datos personales conforme a la Ley 1581 de 2012.
        </label>
        <Button type="submit" className="btn-block" disabled={loading}>
          {loading ? 'Creando cuenta…' : 'REGISTRARME'}
        </Button>
      </form>
      <div className="auth-links">
        <span className="muted">¿Ya tienes cuenta?</span>
        <Link to="/login">Iniciar sesión</Link>
      </div>
    </AuthShell>
  );
}
