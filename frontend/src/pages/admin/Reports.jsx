import { useApi } from '../../hooks/useApi.js';
import { descargarCsv } from '../../utils/csv.js';
import { BarChart, Button, PageHead, Skeleton, StatCard } from '../../components/ui.jsx';

export default function AdminReports() {
  const metrics = useApi('/reports/metrics');
  const dias = useApi('/reports/matchings?days=30');
  const recientes = useApi('/reports/recent?limit=100');

  const m = metrics.data?.data || {};
  const serie = dias.data?.data || [];
  const filas = recientes.data?.data || [];

  const exportarSerie = () => {
    descargarCsv('spams-matchings-por-dia.csv', serie, [
      { key: 'dia', header: 'Día' },
      { key: 'total', header: 'Matchings' }
    ]);
  };

  const exportarRecientes = () => {
    descargarCsv('spams-ultimos-matchings.csv', filas, [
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
        title="Reportes"
        actions={
          <>
            <Button variant="outline" onClick={exportarSerie}>
              CSV por día
            </Button>
            <Button variant="outline" onClick={exportarRecientes}>
              CSV matchings
            </Button>
          </>
        }
      />
      <div className="grid grid-4">
        <StatCard
          label="Usuarios"
          value={metrics.loading ? '—' : m.usuariosRegistrados ?? 0}
          sub={`+${m.usuariosNuevosSemana ?? 0} esta semana`}
          subClass="up"
        />
        <StatCard
          label="Proyectos activos"
          value={metrics.loading ? '—' : m.proyectosActivos ?? 0}
          sub={`+${m.proyectosNuevosSemana ?? 0} nuevos`}
          subClass="up"
          accent="gold"
        />
        <StatCard
          label="Efectividad"
          value={metrics.loading ? '—' : `${m.efectividadMatching ?? 0}%`}
          sub="Aceptadas / postulaciones"
          accent="green"
        />
        <StatCard
          label="Asignaciones"
          value={metrics.loading ? '—' : m.asignacionesTotales ?? 0}
          sub="Semestre actual"
          accent="red"
        />
      </div>
      <div className="card mt-2">
        <div className="card-title">
          <h2>Matchings por día (30 días)</h2>
        </div>
        {dias.loading ? <Skeleton height={220} /> : <BarChart data={serie} />}
      </div>
      <div className="card">
        <div className="card-title">
          <h2>Resumen</h2>
        </div>
        <p className="muted">
          Total de matchings recientes consultados: <strong>{filas.length}</strong>. Usa los botones
          superiores para exportar los reportes en CSV.
        </p>
      </div>
    </>
  );
}
