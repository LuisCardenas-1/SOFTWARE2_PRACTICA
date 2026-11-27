import { useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useApi } from '../../hooks/useApi.js';
import {
  EmptyState,
  Input,
  MatchBadge,
  PageHead,
  ProjectCard,
  Select,
  Skeleton
} from '../../components/ui.jsx';

export default function StudentProjects() {
  const { usuario } = useAuth();
  const proyectos = useApi('/projects?limit=100');
  const matches = useApi(`/matches/student/${usuario.id}`);
  const [q, setQ] = useState('');
  const [area, setArea] = useState('');

  const lista = proyectos.data?.data || [];
  const areas = useMemo(() => [...new Set(lista.map((p) => p.area))], [lista]);
  const mapaMatches = useMemo(() => {
    const mapa = new Map();
    for (const match of matches.data?.data || []) mapa.set(match.id_proyecto, match.puntaje);
    return mapa;
  }, [matches.data]);

  const filtrados = lista.filter((p) => {
    const coincideTexto =
      !q ||
      p.titulo.toLowerCase().includes(q.toLowerCase()) ||
      p.descripcion.toLowerCase().includes(q.toLowerCase());
    const coincideArea = !area || p.area === area;
    return coincideTexto && coincideArea;
  });

  return (
    <>
      <PageHead eyebrow="ESTUDIANTE" title="Proyectos abiertos" />
      <div className="card">
        <div className="row wrap">
          <div className="grow">
            <Input
              placeholder="Buscar por título o descripción…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <Select value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="">Todas las áreas</option>
            {areas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {proyectos.loading ? (
        <div className="grid grid-2 mt-2">
          <Skeleton height={180} />
          <Skeleton height={180} />
          <Skeleton height={180} />
          <Skeleton height={180} />
        </div>
      ) : proyectos.error ? (
        <div className="alert alert-error mt-2">{proyectos.error.message}</div>
      ) : filtrados.length === 0 ? (
        <div className="card mt-2">
          <EmptyState title="No hay proyectos que coincidan" message="Ajusta la búsqueda o el área." />
        </div>
      ) : (
        <div className="grid grid-2 mt-2">
          {filtrados.map((proyecto) => (
            <ProjectCard
              key={proyecto.id_proyecto}
              proyecto={proyecto}
              to={`/estudiante/proyectos/${proyecto.id_proyecto}`}
              footerExtra={
                mapaMatches.has(proyecto.id_proyecto) ? (
                  <MatchBadge value={mapaMatches.get(proyecto.id_proyecto)} />
                ) : null
              }
            />
          ))}
        </div>
      )}
    </>
  );
}
