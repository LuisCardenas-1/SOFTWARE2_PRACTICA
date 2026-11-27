import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { DashboardLayout, RequireRole } from './components/layout.jsx';
import { homeForRole } from './services/roles.js';

import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';
import Forgot from './pages/auth/Forgot.jsx';

import StudentDashboard from './pages/student/Dashboard.jsx';
import StudentProjects from './pages/student/Projects.jsx';
import StudentProjectDetail from './pages/student/ProjectDetail.jsx';
import StudentHistory from './pages/student/History.jsx';
import StudentProfile from './pages/student/Profile.jsx';

import TeacherDashboard from './pages/teacher/Dashboard.jsx';
import ProjectForm from './pages/teacher/ProjectForm.jsx';
import Candidates from './pages/teacher/Candidates.jsx';

import AdminDashboard from './pages/admin/Dashboard.jsx';
import AdminUsers from './pages/admin/Users.jsx';
import AdminProjects from './pages/admin/Projects.jsx';
import AdminMatchings from './pages/admin/Matchings.jsx';
import AdminCatalog from './pages/admin/Catalog.jsx';
import AdminReports from './pages/admin/Reports.jsx';

import Notifications from './pages/Notifications.jsx';

const ADMIN_ROLES = ['ADMINISTRADOR', 'COORDINADOR'];

function Inicio() {
  const { usuario, cargando } = useAuth();
  if (cargando) return <div className="page-loading">Cargando…</div>;
  return <Navigate to={usuario ? homeForRole(usuario.rol) : '/login'} replace />;
}

function solo(roles, page) {
  return <RequireRole roles={roles}>{page}</RequireRole>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Register />} />
      <Route path="/recuperar" element={<Forgot />} />

      <Route element={<RequireRole><DashboardLayout /></RequireRole>}>
        <Route path="/notificaciones" element={<Notifications />} />

        <Route path="/estudiante" element={solo(['ESTUDIANTE'], <StudentDashboard />)} />
        <Route path="/estudiante/proyectos" element={solo(['ESTUDIANTE'], <StudentProjects />)} />
        <Route
          path="/estudiante/proyectos/:id"
          element={solo(['ESTUDIANTE'], <StudentProjectDetail />)}
        />
        <Route path="/estudiante/historial" element={solo(['ESTUDIANTE'], <StudentHistory />)} />
        <Route path="/estudiante/perfil" element={solo(['ESTUDIANTE'], <StudentProfile />)} />

        <Route path="/docente" element={solo(['DOCENTE'], <TeacherDashboard />)} />
        <Route path="/docente/proyectos/nuevo" element={solo(['DOCENTE'], <ProjectForm />)} />
        <Route path="/docente/proyectos/:id/editar" element={solo(['DOCENTE'], <ProjectForm />)} />
        <Route
          path="/docente/proyectos/:id/candidatos"
          element={solo(['DOCENTE'], <Candidates />)}
        />

        <Route path="/admin" element={solo(ADMIN_ROLES, <AdminDashboard />)} />
        <Route path="/admin/usuarios" element={solo(ADMIN_ROLES, <AdminUsers />)} />
        <Route path="/admin/proyectos" element={solo(ADMIN_ROLES, <AdminProjects />)} />
        <Route path="/admin/matchings" element={solo(ADMIN_ROLES, <AdminMatchings />)} />
        <Route path="/admin/catalogo" element={solo(ADMIN_ROLES, <AdminCatalog />)} />
        <Route path="/admin/reportes" element={solo(ADMIN_ROLES, <AdminReports />)} />
      </Route>

      <Route path="*" element={<Inicio />} />
    </Routes>
  );
}
