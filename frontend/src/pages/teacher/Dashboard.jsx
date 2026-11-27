import { Link } from 'react-router-dom';
import { useApi } from '../../hooks/useApi.js';
import { EmptyState, PageHead, ProjectCard, Skeleton } from '../../components/ui.jsx';

export default function TeacherDashboard() {
  const proyectos = useApi('/projects/mine');
  const lista = proyectos.data?.data || [];

  return (
    <>
      <PageHead
        eyebrow="PANEL DOCENTE"
        title="Mis proyectos activos"
        actions={
          <Link className="btn" to="/docente/proyectos/nuevo">
            + Nuevo proyecto
          </Link>
        }
      />
      {proyectos.loading ? (
        <div className="grid grid-2">
          <Skeleton height={200} />
          <Skeleton height={200} />
        </div>
      ) : proyectos.error ? (
        <div className="alert alert-error">{proyectos.error.message}</div>
      ) : lista.length === 0 ? (
        <div className="card">
          <EmptyState
            title="Aún no tienes proyectos"
            message="Crea tu primer proyecto de semillero y define sus requisitos."
            action={
              <Link className="btn" to="/docente/proyectos/nuevo">
                Crear proyecto
              </Link>
            }
          />
        </div>
      ) : (
        <div className="grid grid-2">
          {lista.map((proyecto) => (
            <ProjectCard
              key={proyecto.id_proyecto}
              proyecto={proyecto}
              action={
                <Link
                  className="btn btn-sm"
                  to={`/docente/proyectos/${proyecto.id_proyecto}/candidatos`}
                >
                  VER TODOS LOS CANDIDATOS →
                </Link>
              }
              footerExtra={
                <Link className="btn btn-ghost btn-sm" to={`/docente/proyectos/${proyecto.id_proyecto}/editar`}>
                  Editar
                </Link>
              }
            />
          ))}
        </div>
      )}
    </>
  );
}
