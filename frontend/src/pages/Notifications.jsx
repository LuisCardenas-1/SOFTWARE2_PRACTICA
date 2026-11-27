import { useApi } from '../hooks/useApi.js';
import { api } from '../services/api.js';
import { Button, EmptyState, PageHead, Skeleton } from '../components/ui.jsx';

function fecha(valor) {
  if (!valor) return '';
  return new Date(valor).toLocaleString('es-CO');
}

export default function Notifications() {
  const notificaciones = useApi('/notifications');
  const lista = notificaciones.data?.data || [];
  const noLeidas = notificaciones.data?.noLeidas || 0;

  const marcar = async (id) => {
    await api.put(`/notifications/${id}/read`);
    await notificaciones.reload();
  };

  return (
    <>
      <PageHead
        eyebrow="NOTIFICACIONES"
        title="Centro de notificaciones"
        actions={<span className="tag gold">{noLeidas} sin leer</span>}
      />
      <div className="card">
        {notificaciones.loading ? (
          <div className="stack">
            <Skeleton height={40} />
            <Skeleton height={40} />
            <Skeleton height={40} />
          </div>
        ) : notificaciones.error ? (
          <div className="alert alert-error">{notificaciones.error.message}</div>
        ) : lista.length === 0 ? (
          <EmptyState title="No tienes notificaciones" />
        ) : (
          lista.map((n) => (
            <div key={n.id_notificacion} className={`notif-item ${n.leida ? 'read' : ''}`.trim()}>
              <span className="dot" />
              <div className="notif-body">
                <div>{n.mensaje}</div>
                <div className="notif-time">{fecha(n.fecha)}</div>
              </div>
              {!n.leida && (
                <Button variant="ghost" className="btn-sm" onClick={() => marcar(n.id_notificacion)}>
                  Marcar leída
                </Button>
              )}
            </div>
          ))
        )}
      </div>
    </>
  );
}
