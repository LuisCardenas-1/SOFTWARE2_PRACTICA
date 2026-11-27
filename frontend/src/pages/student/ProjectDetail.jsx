import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useApi } from '../../hooks/useApi.js';
import { api } from '../../services/api.js';
import { PESO_LABELS } from '../../services/roles.js';
import {
  Button,
  MatchBadge,
  PageHead,
  Skeleton,
  StatusBadge,
  Tag,
  Toast
} from '../../components/ui.jsx';

export default function ProjectDetail() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const proyecto = useApi(`/projects/${id}`);
  const matches = useApi(`/matches/student/${usuario.id}`);
  const aplicaciones = useApi('/applications/mine');
  const [toast, setToast] = useState(null);
  const [enviando, setEnviando] = useState(false);

  if (proyecto.loading) return <Skeleton height={240} />;
  if (proyecto.error) return <div className="alert alert-error">{proyecto.error.message}</div>;

  const p = proyecto.data.proyecto;
  const match = (matches.data?.data || []).find((m) => String(m.id_proyecto) === String(id));
  const aplicacion = (aplicaciones.data?.data || []).find(
    (a) => String(a.id_proyecto) === String(id)
  );

  const postular = async () => {
    setEnviando(true);
    try {
      await api.post('/applications', { idProyecto: Number(id) });
      await aplicaciones.reload();
      setToast({ message: 'Postulación enviada correctamente' });
    } catch (err) {
      setToast({ message: err.message, tone: 'error' });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <PageHead
        eyebrow={p.area}
        title={p.titulo}
        actions={
          <>
            <Link className="btn btn-ghost" to="/estudiante/proyectos">
              Volver
            </Link>
            {match && <MatchBadge value={match.puntaje} />}
          </>
        }
      />
      {toast && <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} />}

      <div className="split">
        <div className="card">
          <div className="row-between">
            <span className="muted">Docente: {p.docente}</span>
            <StatusBadge estado={p.estado} />
          </div>
          <p className="mt-2">{p.descripcion}</p>
          <div className="row wrap mt-2">
            <Tag>{p.cupos} cupos</Tag>
            {p.duracion_semanas && <Tag>{p.duracion_semanas} semanas</Tag>}
            <Tag>{p.area}</Tag>
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            <h2>Requisitos</h2>
          </div>
          <div className="tags">
            {(p.requisitos || []).map((req) => (
              <Tag key={req.idCompetencia || req.nombre} tone={req.peso === 'OBLIGATORIO' ? 'gold' : ''}>
                {req.nombre} · {PESO_LABELS[req.peso] || req.peso}
              </Tag>
            ))}
          </div>
          <div className="mt-3">
            {aplicacion ? (
              <div className="alert alert-info">
                Ya te postulaste. Estado actual: <StatusBadge estado={aplicacion.estado} />
              </div>
            ) : (
              <Button
                className="btn-block"
                onClick={postular}
                disabled={enviando || p.estado !== 'ABIERTO'}
              >
                {p.estado !== 'ABIERTO'
                  ? 'PROYECTO NO DISPONIBLE'
                  : enviando
                    ? 'ENVIANDO…'
                    : 'POSTULARME'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
