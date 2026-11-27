import { Link } from 'react-router-dom';
import { useApi } from '../../hooks/useApi.js';
import { DataTable, PageHead, Skeleton, StatusBadge } from '../../components/ui.jsx';

function fecha(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export default function History() {
  const aplicaciones = useApi('/applications/mine');
  const filas = aplicaciones.data?.data || [];

  const columnas = [
    {
      key: 'proyecto',
      header: 'Proyecto',
      render: (row) => (
        <Link to={`/estudiante/proyectos/${row.id_proyecto}`}>{row.titulo}</Link>
      )
    },
    { key: 'area', header: 'Área', render: (row) => row.area },
    { key: 'docente', header: 'Docente', render: (row) => row.docente },
    { key: 'fecha', header: 'Fecha', render: (row) => fecha(row.fecha_postulacion) },
    { key: 'estado', header: 'Estado', render: (row) => <StatusBadge estado={row.estado} /> }
  ];

  return (
    <>
      <PageHead eyebrow="ESTUDIANTE" title="Mis postulaciones" />
      <div className="card">
        {aplicaciones.loading ? (
          <Skeleton height={160} />
        ) : aplicaciones.error ? (
          <div className="alert alert-error">{aplicaciones.error.message}</div>
        ) : (
          <DataTable
            columns={columnas}
            rows={filas}
            empty="Todavía no te has postulado a ningún proyecto"
          />
        )}
      </div>
    </>
  );
}
