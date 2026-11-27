import { useMemo, useState } from 'react';
import { useApi } from '../../hooks/useApi.js';
import { api } from '../../services/api.js';
import { ROLES, ROLE_LABELS } from '../../services/roles.js';
import {
  Button,
  DataTable,
  Input,
  PageHead,
  Select,
  Skeleton,
  StatusBadge,
  Toast
} from '../../components/ui.jsx';

const NUEVO_VACIO = {
  nombre: '',
  email: '',
  contrasena: '',
  rol: 'ESTUDIANTE',
  programa: '',
  semestre: ''
};

export default function AdminUsers() {
  const usuarios = useApi('/admin/users?limit=100');
  const [q, setQ] = useState('');
  const [rol, setRol] = useState('');
  const [mostrarForm, setMostrarForm] = useState(false);
  const [nuevo, setNuevo] = useState(NUEVO_VACIO);
  const [toast, setToast] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const lista = usuarios.data?.data || [];
  const filtrados = useMemo(
    () =>
      lista.filter((u) => {
        const coincide =
          !q ||
          u.nombre.toLowerCase().includes(q.toLowerCase()) ||
          u.email.toLowerCase().includes(q.toLowerCase());
        return coincide && (!rol || u.rol === rol);
      }),
    [lista, q, rol]
  );

  const aviso = (message, tone = 'info') => setToast({ message, tone });

  const crear = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      const res = await api.post('/admin/users', {
        nombre: nuevo.nombre,
        email: nuevo.email,
        contrasena: nuevo.contrasena || undefined,
        rol: nuevo.rol,
        programa: nuevo.programa || undefined,
        semestre: nuevo.semestre ? Number(nuevo.semestre) : undefined
      });
      await usuarios.reload();
      setNuevo(NUEVO_VACIO);
      setMostrarForm(false);
      aviso(
        res.contrasenaTemporal
          ? `Usuario creado. Contraseña temporal: ${res.contrasenaTemporal}`
          : 'Usuario creado correctamente'
      );
    } catch (err) {
      aviso(err.message, 'error');
    } finally {
      setGuardando(false);
    }
  };

  const cambiarRol = async (id, nuevoRol) => {
    try {
      await api.put(`/admin/users/${id}`, { rol: nuevoRol });
      await usuarios.reload();
      aviso('Rol actualizado');
    } catch (err) {
      aviso(err.message, 'error');
    }
  };

  const alternarEstado = async (usuario) => {
    const estado = usuario.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO';
    try {
      if (estado === 'INACTIVO') await api.del(`/admin/users/${usuario.id_usuario}`);
      else await api.put(`/admin/users/${usuario.id_usuario}`, { estado: 'ACTIVO' });
      await usuarios.reload();
      aviso('Estado actualizado');
    } catch (err) {
      aviso(err.message, 'error');
    }
  };

  const resetPassword = async (usuario) => {
    try {
      const res = await api.post(`/admin/users/${usuario.id_usuario}/reset-password`, {});
      aviso(res.contrasenaTemporal ? `Nueva contraseña: ${res.contrasenaTemporal}` : res.mensaje);
    } catch (err) {
      aviso(err.message, 'error');
    }
  };

  const columnas = [
    {
      key: 'nombre',
      header: 'Usuario',
      render: (u) => (
        <div>
          <strong>{u.nombre}</strong>
          <div className="muted" style={{ fontSize: '0.75rem' }}>
            {u.email}
          </div>
        </div>
      )
    },
    {
      key: 'rol',
      header: 'Rol',
      render: (u) => (
        <Select value={u.rol} onChange={(e) => cambiarRol(u.id_usuario, e.target.value)}>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {ROLE_LABELS[r]}
            </option>
          ))}
        </Select>
      )
    },
    { key: 'estado', header: 'Estado', render: (u) => <StatusBadge estado={u.estado} /> },
    {
      key: 'programa',
      header: 'Programa',
      render: (u) => `${u.programa || '—'}${u.semestre ? ` · ${u.semestre}º` : ''}`
    },
    {
      key: 'acciones',
      header: 'Acciones',
      render: (u) => (
        <div className="row wrap" style={{ gap: '0.35rem' }}>
          <Button variant="ghost" className="btn-sm" onClick={() => resetPassword(u)}>
            Resetear
          </Button>
          <Button
            variant={u.estado === 'ACTIVO' ? 'danger' : 'success'}
            className="btn-sm"
            onClick={() => alternarEstado(u)}
          >
            {u.estado === 'ACTIVO' ? 'Desactivar' : 'Activar'}
          </Button>
        </div>
      )
    }
  ];

  return (
    <>
      <PageHead
        eyebrow="ADMINISTRACIÓN"
        title="Usuarios"
        actions={
          <Button onClick={() => setMostrarForm((v) => !v)}>
            {mostrarForm ? 'Cerrar formulario' : '+ Nuevo usuario'}
          </Button>
        }
      />
      {toast && <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} />}

      {mostrarForm && (
        <form className="card" onSubmit={crear}>
          <div className="card-title">
            <h2>Crear usuario</h2>
          </div>
          <div className="form-grid">
            <Input
              label="Nombre"
              value={nuevo.nombre}
              onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })}
              required
            />
            <Input
              label="Correo @uptc.edu.co"
              type="email"
              value={nuevo.email}
              onChange={(e) => setNuevo({ ...nuevo, email: e.target.value })}
              required
            />
            <Input
              label="Contraseña (opcional)"
              type="password"
              value={nuevo.contrasena}
              onChange={(e) => setNuevo({ ...nuevo, contrasena: e.target.value })}
              hint="Si se deja vacía se genera una temporal"
            />
            <Select
              label="Rol"
              value={nuevo.rol}
              onChange={(e) => setNuevo({ ...nuevo, rol: e.target.value })}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </Select>
            <Input
              label="Programa"
              value={nuevo.programa}
              onChange={(e) => setNuevo({ ...nuevo, programa: e.target.value })}
            />
            <Input
              label="Semestre"
              type="number"
              min="1"
              max="12"
              value={nuevo.semestre}
              onChange={(e) => setNuevo({ ...nuevo, semestre: e.target.value })}
            />
          </div>
          <div className="form-actions">
            <Button type="submit" disabled={guardando}>
              {guardando ? 'Creando…' : 'CREAR USUARIO'}
            </Button>
          </div>
        </form>
      )}

      <div className="card">
        <div className="row wrap" style={{ marginBottom: '1rem' }}>
          <div className="grow">
            <Input
              placeholder="Buscar por nombre o correo…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <Select value={rol} onChange={(e) => setRol(e.target.value)}>
            <option value="">Todos los roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </Select>
        </div>
        {usuarios.loading ? (
          <Skeleton height={200} />
        ) : usuarios.error ? (
          <div className="alert alert-error">{usuarios.error.message}</div>
        ) : (
          <DataTable columns={columnas} rows={filtrados} empty="No hay usuarios" />
        )}
      </div>
    </>
  );
}
