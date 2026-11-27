import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../../hooks/useApi.js';
import {
  BarChart,
  DataTable,
  PageHead,
  Skeleton,
  StatCard,
  StatusBadge
} from '../../components/ui.jsx';

function fecha(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleString('es-CO');
}

export default function AdminDashboard() {
  const metrics = useApi('/reports/metrics');
  const dias = useApi('/reports/matchings?days=7');
  const recientes = useApi('/reports/recent?limit=8');
  const live = useApi('/audit/live');

  useEffect(() => {
    const timer = setInterval(() => live.reload(), 15000);
    return () => clearInterval(timer);
  }, [live.reload]);

  const m = metrics.data?.data || {};
  const serie = dias.data?.data || [];
  const ultimos = recientes.data?.data || [];
  const eventos = live.data?.data || [];

  const columnasRecientes = [
    { key: 'estudiante', header: 'Estudiante', render: (r) => r.estudiante },
    { key: 'proyecto', header: 'Proyecto', render: (r) => r.proyecto },
    { key: 'docente', header: 'Docente', render: (r) => r.docente },
    { key: 'puntaje', header: '%', render: (r) => `${Number(r.puntaje).toFixed(0)}%` },
    {
      key: 'estado',
      header: 'Estado',
      render: (r) => (r.estado ? <StatusBadge estado={r.estado} /> : '—')
    }
  ];

  const columnasLive = [
    { key: 'tipo', header: 'Evento', render: (r) => r.tipo },
    { key: 'usuario', header: 'Usuario', render: (r) => r.usuario || 'sistema' },
    { key: 'fecha', header: 'Hora', render: (r) => fecha(r.timestamp) }
  ];

  return (
    <>
      <PageHead
        eyebrow="PANEL ADMINISTRATIVO"
        title="Dashboard"
        actions={
          <Link className="btn" to="/admin/usuarios">
            + Nuevo usuario
          </Link>
        }
      />
      {metrics.error && <div className="alert alert-error">{metrics.error.message}</div>}
      <div className="grid grid-4">
        <StatCard
          label="Usuarios registrados"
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
          label="Efectividad matching"
          value={metrics.loading ? '—' : `${m.efectividadMatching ?? 0}%`}
          sub="Aceptadas / postulaciones"
          accent="green"
        />
        <StatCard
          label="Asignaciones totales"
          value={metrics.loading ? '—' : m.asignacionesTotales ?? 0}
          sub="Aceptadas del semestre"
          accent="red"
        />
      </div>

      <div className="split mt-2">
        <div className="card">
          <div className="card-title">
            <h2>Matchings realizados</h2>
            <span className="muted" style={{ fontSize: '0.78rem' }}>
              Últimos 7 días
            </span>
          </div>
          {dias.loading ? <Skeleton height={220} /> : <BarChart data={serie} />}
        </div>
        <div className="card">
          <div className="card-title">
            <h2>Actividad en vivo</h2>
            <span className="tag green">polling 15 s</span>
          </div>
          {live.loading ? (
            <Skeleton height={160} />
          ) : (
            <DataTable columns={columnasLive} rows={eventos.slice(0, 8)} empty="Sin eventos aún" />
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          <h2>Últimos matchings realizados</h2>
          <Link className="pc-link" to="/admin/matchings">
            VER TODOS →
          </Link>
        </div>
        {recientes.loading ? (
          <Skeleton height={160} />
        ) : (
          <DataTable columns={columnasRecientes} rows={ultimos} empty="Sin matchings" />
        )}
      </div>
    </>
  );
}
