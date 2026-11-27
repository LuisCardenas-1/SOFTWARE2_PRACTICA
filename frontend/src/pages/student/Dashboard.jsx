import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useApi } from '../../hooks/useApi.js';
import {
  DataTable,
  MatchBadge,
  PageHead,
  ProgressBar,
  Skeleton,
  StatCard,
  StatusBadge
} from '../../components/ui.jsx';

export default function StudentDashboard() {
  const { usuario } = useAuth();
  const summary = useApi('/me/summary');
  const matches = useApi(`/matches/student/${usuario.id}`);

  const s = summary.data;
  const lista = matches.data?.data || [];
  const cargando = summary.loading || matches.loading;
  const error = summary.error || matches.error;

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
    { key: 'match', header: 'Compatibilidad', render: (row) => <MatchBadge value={row.puntaje} /> },
    { key: 'estado', header: 'Estado', render: (row) => <StatusBadge estado={row.estado} /> }
  ];

  return (
    <>
      <PageHead
        eyebrow="PANEL ESTUDIANTE"
        title={`¡Bienvenido, ${usuario.nombre}!`}
        actions={
          <>
            <Link className="btn btn-outline" to="/estudiante/perfil">
              Actualizar perfil
            </Link>
            <Link className="btn" to="/estudiante/proyectos">
              Explorar proyectos
            </Link>
          </>
        }
      />
      {error && <div className="alert alert-error">{error.message}</div>}
      <div className="grid grid-3">
        <StatCard
          label="Perfil completo"
          value={`${s?.porcentajePerfil ?? 0}%`}
          sub="Datos, competencias e intereses"
          accent="green"
        />
        <StatCard label="Competencias" value={s?.competencias ?? 0} sub="Registradas en tu perfil" />
        <StatCard
          label="Matches activos"
          value={s?.matchesActivos ?? 0}
          sub="Proyectos abiertos compatibles"
          accent="gold"
        />
      </div>

      <div className="card mt-2">
        <div className="row-between">
          <div>
            <div className="stat-label">PERFIL</div>
            <h3>Completa tu perfil para mejorar tus recomendaciones</h3>
          </div>
          <Link className="btn btn-ghost btn-sm" to="/estudiante/perfil">
            Completar
          </Link>
        </div>
        <div className="mt-2">
          <ProgressBar value={s?.porcentajePerfil ?? 0} green={(s?.porcentajePerfil ?? 0) >= 80} />
        </div>
        <div className="muted mt-1" style={{ fontSize: '0.8rem' }}>
          {s?.porcentajePerfil ?? 0}% completado · {s?.competencias ?? 0} competencias registradas
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          <h2>Proyectos recomendados</h2>
          <Link className="pc-link" to="/estudiante/proyectos">
            VER MÁS →
          </Link>
        </div>
        {cargando ? (
          <div className="stack">
            <Skeleton height={20} />
            <Skeleton height={20} />
            <Skeleton height={20} />
          </div>
        ) : (
          <DataTable columns={columnas} rows={lista.slice(0, 5)} empty="Aún no hay proyectos compatibles" />
        )}
      </div>

      <div className="card">
        <div className="card-title">
          <h2>Acciones rápidas</h2>
        </div>
        <div className="quick-actions">
          <Link className="btn btn-outline" to="/estudiante/perfil">
            Editar competencias
          </Link>
          <Link className="btn btn-outline" to="/estudiante/proyectos">
            Ver proyectos abiertos
          </Link>
          <Link className="btn btn-outline" to="/estudiante/historial">
            Revisar mis postulaciones
          </Link>
        </div>
      </div>
    </>
  );
}
