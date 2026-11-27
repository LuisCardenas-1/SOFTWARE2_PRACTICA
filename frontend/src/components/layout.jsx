import { useEffect, useState } from 'react';
import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../services/api.js';
import { iniciales, homeForRole, ROLE_LABELS } from '../services/roles.js';

const NAV = {
  ESTUDIANTE: [
    {
      section: 'PANEL',
      items: [
        { to: '/estudiante', label: 'Dashboard', end: true },
        { to: '/estudiante/proyectos', label: 'Proyectos' },
        { to: '/estudiante/historial', label: 'Historial' }
      ]
    },
    { section: 'CONFIG', items: [{ to: '/estudiante/perfil', label: 'Mi perfil' }] },
    { section: 'MÁS', items: [{ to: '/notificaciones', label: 'Notificaciones' }] }
  ],
  DOCENTE: [
    {
      section: 'PANEL',
      items: [
        { to: '/docente', label: 'Mis proyectos', end: true },
        { to: '/docente/proyectos/nuevo', label: 'Nuevo proyecto' }
      ]
    },
    { section: 'MÁS', items: [{ to: '/notificaciones', label: 'Notificaciones' }] }
  ],
  ADMINISTRADOR: [
    {
      section: 'PANEL',
      items: [
        { to: '/admin', label: 'Dashboard', end: true },
        { to: '/admin/usuarios', label: 'Usuarios' },
        { to: '/admin/proyectos', label: 'Proyectos' },
        { to: '/admin/matchings', label: 'Matchings' }
      ]
    },
    {
      section: 'CONFIG',
      items: [
        { to: '/admin/catalogo', label: 'Catálogo' },
        { to: '/admin/reportes', label: 'Reportes' }
      ]
    },
    { section: 'MÁS', items: [{ to: '/notificaciones', label: 'Notificaciones' }] }
  ]
};
NAV.COORDINADOR = NAV.ADMINISTRADOR;

export function AuthShell({ children }) {
  return (
    <div className="auth-wrap">
      <div className="auth-hero">
        <span className="logo">SPAMS</span>
        <h1>Conecta tu talento con la investigación</h1>
        <p>
          Sistema de Emparejamiento Automático para Semilleros. Encuentra proyectos según tus
          competencias y acompaña a tus estudiantes en su ruta investigativa.
        </p>
        <span className="hero-badge">ESCUELA DE INGENIERÍA DE SISTEMAS · UPTC</span>
      </div>
      <div className="auth-panel">
        <div className="auth-card">{children}</div>
      </div>
    </div>
  );
}

export function RequireRole({ roles, children }) {
  const { usuario, cargando } = useAuth();
  if (cargando) return <div className="page-loading">Cargando…</div>;
  if (!usuario) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(usuario.rol)) {
    return <Navigate to={homeForRole(usuario.rol)} replace />;
  }
  return children;
}

export function Topbar() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const [noLeidas, setNoLeidas] = useState(0);

  useEffect(() => {
    let activo = true;
    const cargar = () => {
      api
        .get('/notifications?unread=true')
        .then((res) => {
          if (activo) setNoLeidas(res.noLeidas || 0);
        })
        .catch(() => {});
    };
    cargar();
    const timer = setInterval(cargar, 60000);
    return () => {
      activo = false;
      clearInterval(timer);
    };
  }, []);

  const cerrar = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="topbar">
      <span className="logo">SPAMS</span>
      <nav className="top-links">
        <NavLink to={homeForRole(usuario.rol)} end>
          Inicio
        </NavLink>
      </nav>
      <div className="spacer" />
      <button className="bell" onClick={() => navigate('/notificaciones')} aria-label="Notificaciones">
        N
        {noLeidas > 0 && <span className="dot">{noLeidas > 9 ? '9+' : noLeidas}</span>}
      </button>
      <div className="row" style={{ gap: '0.55rem' }}>
        <div className="avatar">{iniciales(usuario.nombre)}</div>
        <div className="user-name">
          {usuario.nombre}
          <small>{ROLE_LABELS[usuario.rol]}</small>
        </div>
      </div>
      <button className="logout-btn" onClick={cerrar}>
        Salir
      </button>
    </header>
  );
}

export function Sidebar({ sections }) {
  return (
    <aside className="sidebar">
      {sections.map((section) => (
        <div key={section.section}>
          <div className="section-label">{section.section}</div>
          {section.items.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {item.label}
            </NavLink>
          ))}
        </div>
      ))}
    </aside>
  );
}

export function DashboardLayout() {
  const { usuario } = useAuth();
  const secciones = NAV[usuario?.rol] || [];
  return (
    <div className="app-shell">
      <Topbar />
      <Sidebar sections={secciones} />
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
