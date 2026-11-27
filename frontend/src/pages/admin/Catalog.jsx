import { useState } from 'react';
import { useApi } from '../../hooks/useApi.js';
import { api } from '../../services/api.js';
import {
  Button,
  DataTable,
  Input,
  PageHead,
  Skeleton,
  StatusBadge,
  Toast
} from '../../components/ui.jsx';

const VACIO = { nombre: '', categoria: '', descripcion: '' };

export default function AdminCatalog() {
  const catalogo = useApi('/admin/catalog');
  const [form, setForm] = useState(VACIO);
  const [toast, setToast] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const aviso = (message, tone = 'info') => setToast({ message, tone });

  const crear = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      await api.post('/admin/catalog', {
        nombre: form.nombre,
        categoria: form.categoria,
        descripcion: form.descripcion || undefined
      });
      await catalogo.reload();
      setForm(VACIO);
      aviso('Competencia creada');
    } catch (err) {
      aviso(err.message, 'error');
    } finally {
      setGuardando(false);
    }
  };

  const alternar = async (competencia) => {
    const estado = competencia.estado === 'ACTIVA' ? 'INACTIVA' : 'ACTIVA';
    try {
      await api.put(`/admin/catalog/${competencia.id_competencia}`, { estado });
      await catalogo.reload();
      aviso('Estado actualizado');
    } catch (err) {
      aviso(err.message, 'error');
    }
  };

  const columnas = [
    { key: 'nombre', header: 'Competencia', render: (c) => c.nombre },
    { key: 'categoria', header: 'Categoría', render: (c) => c.categoria },
    { key: 'descripcion', header: 'Descripción', render: (c) => c.descripcion || '—' },
    { key: 'estado', header: 'Estado', render: (c) => <StatusBadge estado={c.estado} /> },
    {
      key: 'acciones',
      header: 'Acciones',
      render: (c) => (
        <Button
          variant={c.estado === 'ACTIVA' ? 'danger' : 'success'}
          className="btn-sm"
          onClick={() => alternar(c)}
        >
          {c.estado === 'ACTIVA' ? 'Desactivar' : 'Activar'}
        </Button>
      )
    }
  ];

  return (
    <>
      <PageHead eyebrow="ADMINISTRACIÓN" title="Catálogo de competencias" />
      {toast && <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} />}

      <form className="card" onSubmit={crear}>
        <div className="card-title">
          <h2>Nueva competencia</h2>
        </div>
        <div className="form-grid">
          <Input
            label="Nombre"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            required
          />
          <Input
            label="Categoría"
            value={form.categoria}
            onChange={(e) => setForm({ ...form, categoria: e.target.value })}
            required
          />
          <div className="full">
            <Input
              label="Descripción"
              value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
            />
          </div>
        </div>
        <div className="form-actions">
          <Button type="submit" disabled={guardando}>
            {guardando ? 'Creando…' : 'AGREGAR AL CATÁLOGO'}
          </Button>
        </div>
      </form>

      <div className="card">
        {catalogo.loading ? (
          <Skeleton height={200} />
        ) : catalogo.error ? (
          <div className="alert alert-error">{catalogo.error.message}</div>
        ) : (
          <DataTable
            columns={columnas}
            rows={catalogo.data?.data || []}
            empty="No hay competencias"
          />
        )}
      </div>
    </>
  );
}
