import { useApi } from '../../hooks/useApi.js';
import { descargarCsv } from '../../utils/csv.js';
import {
  BarChart,
  Button,
  DataTable,
  PageHead,
  Skeleton,
  StatusBadge
} from '../../components/ui.jsx';

function fecha(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleString('es-CO');
}

export default function AdminMatchings() {
  const recientes = useApi('/reports/recent?limit=100');
  const dias = useApi('/reports/matchings?days=30');
  const filas = recientes.data?.data || [];

  const columnas = [
    { key: 'estudiante', header: 'Estudiante', render: (r) => r.estudiante },
    { key: 'proyecto', header: 'Proyecto', render: (r) => r.proyecto },
    { key: 'docente', header: 'Docente', render: (r) => r.docente },
    { key: 'puntaje', header: '%', render: (r) => `${Number(r.puntaje).toFixed(2)}%` },
    {
      key: 'estado',
      header: 'Estado',
      render: (r) => (r.estado ? <StatusBadge estado={r.estado} /> : '—')
    },
    { key: 'fecha', header: 'Fecha', render: (r) => fecha(r.fecha_calculo) }
  ];

  const exportar = () => {
    descargarCsv('spams-matchings.csv', filas, [
      { key: 'estudiante', header: 'Estudiante' },
      { key: 'proyecto', header: 'Proyecto' },
      { key: 'docente', header: 'Docente' },
      { key: 'puntaje', header: 'Puntaje' },
      { key: 'estado', header: 'Estado' },
      { key: 'fecha_calculo', header: 'Fecha' }
    ]);
  };

  return (
    <>
      <PageHead
        eyebrow="ADMINISTRACIÓN"
        title="Matchings"
        actions={
          <Button variant="outline" onClick={exportar} disabled={filas.length === 0}>
            Exportar CSV
          </Button>
        }
      />
      <div className="card">
        <div className="card-title">
          <h2>Matchings por día</h2>
          <span className="muted" style={{ fontSize: '0.78rem' }}>
            Últimos 30 días
          </span>
        </div>
        {dias.loading ? <Skeleton height={220} /> : <BarChart data={dias.data?.data || []} />}
      </div>
      <div className="card">
        <div className="card-title">
          <h2>Últimos matchings</h2>
        </div>
        {recientes.loading ? (
          <Skeleton height={200} />
        ) : recientes.error ? (
          <div className="alert alert-error">{recientes.error.message}</div>
        ) : (
          <DataTable columns={columnas} rows={filas} empty="Sin matchings registrados" />
        )}
      </div>
    </>
  );
}
