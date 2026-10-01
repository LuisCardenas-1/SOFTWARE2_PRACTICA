# SPAMS - Sistema de Emparejamiento Automático para Semilleros

## Arquitectura MVC por Capas

### Estructura del Proyecto

```
Proyecto_Soft_2/
├── frontend/                    # Capa de Presentación
│   ├── views/                   # Vistas (HTML)
│   │   ├── login.html
│   │   ├── dashboard-estudiante.html
│   │   ├── perfil-competencias.html
│   │   ├── panel-docente.html
│   │   └── dashboard-admin.html
│   ├── controllers/             # Controladores del frontend
│   │   └── app.js
│   ├── models/                  # Modelos de datos del frontend
│   │   └── data.js
│   ├── css/                     # Estilos
│   │   └── styles.css
│   └── assets/                  # Recursos estáticos
│
├── backend/                     # Capa de Lógica de Negocio
│   ├── controllers/             # Controladores REST
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── project.controller.js
│   │   ├── matching.controller.js
│   │   └── admin.controller.js
│   ├── services/                # Servicios (lógica de negocio)
│   │   ├── auth.service.js
│   │   ├── user.service.js
│   │   ├── project.service.js
│   │   ├── matching.service.js
│   │   └── admin.service.js
│   ├── models/                  # Modelos (entidades)
│   │   ├── user.model.js
│   │   ├── competency.model.js
│   │   ├── project.model.js
│   │   └── matchingResult.model.js
│   ├── routes/                  # Rutas API
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── project.routes.js
│   │   ├── matching.routes.js
│   │   └── admin.routes.js
│   ├── config/                  # Configuración
│   │   └── database.js
│   ├── database/                # Scripts de base de datos
│   │   └── schema.sql
│   ├── package.json
│   └── server.js
```

## Ejecución del Proyecto

### Backend

```bash
cd backend
npm install
npm start
```

El backend estará disponible en `http://localhost:3000`

### Frontend

El frontend es servido por el backend. Una vez que el backend esté corriendo, abrir:

```
http://localhost:3000/views/login.html
```

## Credenciales de Prueba

| Rol | Email | Contraseña |
|-----|-------|------------|
| Estudiante | camilo@uptc.edu.co | cualquier contraseña |
| Docente | perez@uptc.edu.co | cualquier contraseña |
| Administrador | admin@uptc.edu.co | cualquier contraseña |

## Vistas del Sistema

1. **Login** - Pantalla de autenticación con selección de rol
2. **Dashboard Estudiante** - Resumen de perfil, competencias y proyectos recomendados
3. **Perfil de Competencias** - Gestión de competencias técnicas e intereses
4. **Panel Docente** - Gestión de proyectos y revisión de candidatos
5. **Dashboard Administrativo** - KPIs del sistema, gráficos y actividad reciente

## Tecnologías

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Node.js, Express
- **Base de Datos**: PostgreSQL
- **Autenticación**: JWT (JSON Web Tokens)
