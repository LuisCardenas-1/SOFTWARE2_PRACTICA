import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApi } from '../../hooks/useApi.js';
import { api } from '../../services/api.js';
import { NIVEL_LABELS } from '../../services/roles.js';
import {
  Button,
  DataTable,
  MatchBadge,
  PageHead,
  Skeleton,
  StatusBadge,
  Tag,
  Toast
} from '../../components/ui.jsx';

export default function Candidates() {
  const { id } = useParams();
  const proyecto = useApi(`/projects/${id}`);
  const candidatos = useApi(`/matches/project/${id}`);
  const [toast, setToast] = useState(null);

  const cambiarEstado = async (postulacionId, estado) => {
    try {
      await api.put(`/applications/${postulacionId}`, { estado });
      await candidatos.reload();
      setToast({ message: `Postulación actualizada a ${estado}` });
    } catch (err) {
      setToast({ message: err.message, tone: 'error' });
    }
  };

  const columnas = [
    {
      key: 'estudiante',
      header: 'Estudiante',
      render: (row) => (
        <div>
          <strong>{row.nombre}</strong>
          <div className="muted" style={{ fontSize: '0.75rem' }}>
            {row.email}
          </div>
        </div>
      )
    },
    {
      key: 'programa',
      header: 'Programa',
      render: (row) => `${row.programa || '—'} · Sem. ${row.semestre || '—'}`
    },
    {
      key: 'competencias',
      header: 'Competencias',
      render: (row) => (
        <div className="tags">
          {(row.competencias || []).slice(0, 4).map((c) => (
            <Tag key={c.nombre} tone={c.nivel >= 85 ? 'green' : ''}>
              {c.nombre} ({NIVEL_LABELS[c.nivel] || c.nivel})
            </Tag>
          ))}
        </div>
      )
    },
    { key: 'match', header: 'Match', render: (row) => <MatchBadge value={row.puntaje} /> },
    {
      key: 'estado',
      header: 'Postulación',
      render: (row) =>
        row.postulacion_estado ? (
          <StatusBadge estado={row.postulacion_estado} />
        ) : (
          <span className="muted">Sin postulación</span>
        )
    },
    {
      key: 'acciones',
      header: 'Acciones',
      render: (row) =>
        row.id_postulacion ? (
          <div className="row wrap" style={{ gap: '0.35rem' }}>
            <Button
              variant="success"
              className="btn-sm"
              onClick={() => cambiarEstado(row.id_postulacion, 'ACEPTADA')}
            >
              Aceptar
            </Button>
            <Button
              variant="ghost"
              className="btn-sm"
              onClick={() => cambiarEstado(row.id_postulacion, 'EN_REVISION')}
            >
              En revisión
            </Button>
            <Button
              variant="danger"
              className="btn-sm"
              onClick={() => cambiarEstado(row.id_postulacion, 'RECHAZADA')}
            >
              Rechazar
            </Button>
          </div>
        ) : (
          <span className="muted" style={{ fontSize: '0.75rem' }}>
            Esperando postulación
          </span>
        )
    }
  ];

  const p = proyecto.data?.proyecto;

  return (
    <>
      <PageHead
        eyebrow="DOCENTE · CANDIDATOS"
        title={p ? p.titulo : 'Candidatos'}
        actions={
          <Link className="btn btn-ghost" to="/docente">
            Volver a mis proyectos
          </Link>
        }
      />
      {toast && <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} />}
      {p && (
        <div className="card">
          <div className="row wrap">
            <StatusBadge estado={p.estado} />
            <Tag>{p.cupos} cupos</Tag>
            <Tag>{p.area}</Tag>
            <span className="muted">Ranking por compatibilidad de competencias</span>
          </div>
        </div>
      )}
      <div className="card">
        {candidatos.loading ? (
          <Skeleton height={200} />
        ) : candidatos.error ? (
          <div className="alert alert-error">{candidatos.error.message}</div>
        ) : (
          <DataTable
            columns={columnas}
            rows={candidatos.data?.data || []}
            empty="Aún no hay estudiantes con competencias compatibles"
          />
        )}
      </div>
    </>
  );
}
