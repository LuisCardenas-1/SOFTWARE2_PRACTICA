import { useMemo, useState } from 'react';
import { useApi } from '../../hooks/useApi.js';
import { ESTADOS_PROYECTO } from '../../services/roles.js';
import {
  DataTable,
  Input,
  PageHead,
  Select,
  Skeleton,
  StatusBadge
} from '../../components/ui.jsx';

function fecha(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleDateString('es-CO');
}

export default function AdminProjects() {
  const proyectos = useApi('/admin/projects?limit=100');
  const [q, setQ] = useState('');
  const [estado, setEstado] = useState('');

  const lista = proyectos.data?.data || [];
  const filtrados = useMemo(
    () =>
      lista.filter((p) => {
        const coincide = !q || p.titulo.toLowerCase().includes(q.toLowerCase());
        return coincide && (!estado || p.estado === estado);
      }),
    [lista, q, estado]
  );

  const columnas = [
    { key: 'titulo', header: 'Proyecto', render: (p) => p.titulo },
    { key: 'area', header: 'Área', render: (p) => p.area },
    { key: 'docente', header: 'Docente', render: (p) => p.docente },
    { key: 'cupos', header: 'Cupos', render: (p) => p.cupos },
    { key: 'postulaciones', header: 'Postulaciones', render: (p) => p.postulaciones ?? 0 },
    { key: 'estado', header: 'Estado', render: (p) => <StatusBadge estado={p.estado} /> },
    { key: 'fecha', header: 'Publicado', render: (p) => fecha(p.fecha_publicacion) }
  ];

  return (
    <>
      <PageHead eyebrow="ADMINISTRACIÓN" title="Proyectos" />
      <div className="card">
        <div className="row wrap" style={{ marginBottom: '1rem' }}>
          <div className="grow">
            <Input
              placeholder="Buscar por título…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <Select value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="">Todos los estados</option>
            {ESTADOS_PROYECTO.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </Select>
        </div>
        {proyectos.loading ? (
          <Skeleton height={200} />
        ) : proyectos.error ? (
          <div className="alert alert-error">{proyectos.error.message}</div>
        ) : (
          <DataTable columns={columnas} rows={filtrados} empty="No hay proyectos" />
        )}
      </div>
    </>
  );
}
