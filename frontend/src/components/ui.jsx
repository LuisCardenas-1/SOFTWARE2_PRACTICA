import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { NIVEL_LABELS, PESO_LABELS } from '../services/roles.js';

export function Button({ variant = 'primary', className = '', children, ...props }) {
  const clases = ['btn', variant !== 'primary' ? `btn-${variant}` : '', className]
    .filter(Boolean)
    .join(' ');
  return (
    <button className={clases} {...props}>
      {children}
    </button>
  );
}

export function Input({ label, error, hint, id, ...props }) {
  const inputId = id || props.name;
  return (
    <div className="field">
      {label && <label htmlFor={inputId}>{label}</label>}
      <input id={inputId} {...props} />
      {hint && <span className="hint">{hint}</span>}
      {error && <span className="error-text">{error}</span>}
    </div>
  );
}

export function Select({ label, children, id, ...props }) {
  const selectId = id || props.name;
  return (
    <div className="field">
      {label && <label htmlFor={selectId}>{label}</label>}
      <select id={selectId} {...props}>
        {children}
      </select>
    </div>
  );
}

export function Textarea({ label, id, ...props }) {
  const areaId = id || props.name;
  return (
    <div className="field">
      {label && <label htmlFor={areaId}>{label}</label>}
      <textarea id={areaId} {...props} />
    </div>
  );
}

export function Tag({ children, tone = '' }) {
  return <span className={`tag ${tone}`.trim()}>{children}</span>;
}

const STATUS_TONES = {
  ABIERTO: 'green',
  ACEPTADA: 'green',
  ACTIVO: 'green',
  ACTIVA: 'green',
  EN_REVISION: 'amber',
  PENDIENTE: 'amber',
  RECHAZADA: 'red',
  CERRADO: 'gray',
  BORRADOR: 'gray',
  FINALIZADO: 'gray',
  INACTIVO: 'gray',
  INACTIVA: 'gray'
};

const STATUS_LABELS = {
  ABIERTO: 'Abierto',
  ACEPTADA: 'Aceptada',
  ACTIVO: 'Activo',
  ACTIVA: 'Activa',
  EN_REVISION: 'En revisión',
  PENDIENTE: 'Pendiente',
  RECHAZADA: 'Rechazada',
  CERRADO: 'Cerrado',
  BORRADOR: 'Borrador',
  FINALIZADO: 'Finalizado',
  INACTIVO: 'Inactivo',
  INACTIVA: 'Inactiva'
};

export function StatusBadge({ estado }) {
  if (!estado) return <span className="badge badge-gray">—</span>;
  return (
    <span className={`badge badge-${STATUS_TONES[estado] || 'gray'}`}>
      {STATUS_LABELS[estado] || estado}
    </span>
  );
}

export function MatchBadge({ value }) {
  const numero = Number(value) || 0;
  const clase = numero >= 85 ? 'match-high' : numero >= 70 ? 'match-mid' : 'match-low';
  return <span className={`match-badge ${clase}`}>{Math.round(numero)}%</span>;
}

export function StatCard({ label, value, sub, accent = '', subClass = '' }) {
  return (
    <div className={`stat-card ${accent}`.trim()}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {sub && <div className={`stat-sub ${subClass}`.trim()}>{sub}</div>}
    </div>
  );
}

export function ProgressBar({ value, green = false }) {
  const ancho = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className={`progress ${green ? 'green' : ''}`.trim()}>
      <span style={{ width: `${ancho}%` }} />
    </div>
  );
}

export function CompetenciaBar({ nombre, nivel }) {
  return (
    <div className="comp-row">
      <div className="comp-head">
        <span>{nombre}</span>
        <span className="nivel">{NIVEL_LABELS[nivel] || nivel}</span>
      </div>
      <ProgressBar value={nivel} green={nivel >= 85} />
    </div>
  );
}

export function EmptyState({ title = 'Sin información', message, action }) {
  return (
    <div className="empty">
      <div className="empty-icon">◇</div>
      <strong>{title}</strong>
      {message && <p className="muted mt-1">{message}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function Skeleton({ height = 16, width = '100%', className = '' }) {
  return (
    <div
      className={`skeleton ${className}`.trim()}
      style={{ height, width }}
      aria-hidden="true"
    />
  );
}

export function DataTable({ columns, rows, empty = 'No hay registros' }) {
  return (
    <div className="table-wrap">
      <table className="data">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                <EmptyState title={empty} />
              </td>
            </tr>
          ) : (
            rows.map((row, index) => (
              <tr key={row.id ?? row.id_proyecto ?? row.id_usuario ?? index}>
                {columns.map((col) => (
                  <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function ProjectCard({ proyecto, to, action, footerExtra }) {
  const requisitos = proyecto.requisitos || [];
  const titulo = (
    <h3>
      {to ? <Link to={to}>{proyecto.titulo}</Link> : proyecto.titulo}
    </h3>
  );
  return (
    <article className="project-card">
      <div className="pc-head">
        <div>
          {titulo}
          <div className="muted" style={{ fontSize: '0.78rem' }}>
            {proyecto.area}
            {proyecto.docente ? ` · ${proyecto.docente}` : ''}
          </div>
        </div>
        <StatusBadge estado={proyecto.estado} />
      </div>
      <p className="pc-desc">{proyecto.descripcion}</p>
      <div className="tags">
        {requisitos.slice(0, 5).map((req) => (
          <Tag key={req.idCompetencia || req.nombre} tone={req.peso === 'OBLIGATORIO' ? 'gold' : ''}>
            {req.nombre} · {PESO_LABELS[req.peso] || req.peso}
          </Tag>
        ))}
      </div>
      <div className="pc-foot">
        <span className="muted" style={{ fontSize: '0.78rem' }}>
          {proyecto.cupos ? `${proyecto.cupos} cupos` : ''}
          {typeof proyecto.candidatos === 'number' ? ` · ${proyecto.candidatos} candidatos` : ''}
          {typeof proyecto.postulaciones === 'number'
            ? ` · ${proyecto.postulaciones} postulaciones`
            : ''}
        </span>
        <div className="row">
          {footerExtra}
          {action}
          {to && !action && <Link className="pc-link" to={to}>VER DETALLE →</Link>}
        </div>
      </div>
    </article>
  );
}

export function BarChart({ data, labelKey = 'dia', valueKey = 'total' }) {
  const width = 640;
  const height = 220;
  const padding = 30;
  const valores = data.map((d) => Number(d[valueKey]) || 0);
  const maximo = Math.max(1, ...valores);
  const anchoBarra = data.length ? (width - padding * 2) / data.length : 0;
  return (
    <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Gráfico de barras">
      <line
        className="axis"
        x1={padding}
        y1={height - padding}
        x2={width - padding}
        y2={height - padding}
      />
      {data.map((item, index) => {
        const valor = Number(item[valueKey]) || 0;
        const alto = ((height - padding * 2) * valor) / maximo;
        const x = padding + index * anchoBarra + anchoBarra * 0.2;
        const y = height - padding - alto;
        return (
          <g key={item[labelKey] || index}>
            <rect
              className="bar"
              x={x}
              y={y}
              width={anchoBarra * 0.6}
              height={Math.max(alto, valor > 0 ? 2 : 0)}
              rx="3"
            />
            <text className="label" x={x + anchoBarra * 0.3} y={height - padding + 14} textAnchor="middle">
              {String(item[labelKey] || '').slice(5)}
            </text>
            <text className="label" x={x + anchoBarra * 0.3} y={y - 5} textAnchor="middle">
              {valor}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function Toast({ message, tone = 'info', onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => onClose?.(), 3500);
    return () => clearTimeout(timer);
  }, [message, onClose]);
  return (
    <div className={`toast ${tone === 'error' ? 'error' : ''}`.trim()} role="status">
      {message}
    </div>
  );
}

export function PageHead({ eyebrow, title, actions }) {
  return (
    <div className="page-head row-between">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
      </div>
      {actions && <div className="row wrap">{actions}</div>}
    </div>
  );
}
