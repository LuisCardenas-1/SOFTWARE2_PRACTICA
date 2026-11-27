# PLAN DE EJECUCIÓN PARA OPENCODE — SPAMS (Sistema de Emparejamiento Automático para Semilleros)

> **Cómo usar este archivo.** Copia este archivo a la raíz de un repositorio vacío como `PLAN.md`, y copia la **Parte A** también como `AGENTS.md` (OpenCode lo lee automáticamente). Luego inicia OpenCode en esa carpeta y pega el prompt de la sección "Prompt inicial" al final.

---

# PARTE A — REGLAS PERMANENTES (van en AGENTS.md)

## A.1 Qué se construye
Aplicación web real para la Escuela de Ingeniería de Sistemas de la UPTC Seccional Sogamoso. Conecta estudiantes con proyectos de semilleros de investigación mediante un algoritmo de matching por competencias. Roles: **ESTUDIANTE, DOCENTE, COORDINADOR, ADMINISTRADOR**. Idioma de la interfaz y de los mensajes: **español (Colombia)**. Autor: Luis Carlos Cardenas Gil.

## A.2 Stack obligatorio (no cambiar sin avisar)
| Capa | Tecnología |
|---|---|
| Lenguaje | JavaScript (ES modules), Node.js 20 LTS. **No TypeScript.** |
| Backend | Express 4, zod (validación), jsonwebtoken, bcryptjs, helmet, cors, express-rate-limit, pino, pg, ioredis, bullmq, mongoose, nodemailer, prom-client, swagger-ui-express, yaml |
| Frontend | React 18 + Vite, React Router 6, CSS con variables (sin Tailwind), `@fontsource/*` para fuentes locales |
| Datos | PostgreSQL 15 (transaccional), Redis 7 (caché, sesiones, colas), MongoDB 6 (auditoría) |
| Infra | Docker Compose; NGINX sirve el frontend compilado; Mailpit para correo en desarrollo; Prometheus + Grafana en perfil `monitoring` |
| Pruebas | Backend: Jest + Supertest. Frontend: Vitest + Testing Library. Carga: k6. Estilo: ESLint + Prettier |

## A.3 Estructura del repositorio
```
spams/
├── AGENTS.md  PLAN.md  PROGRESS.md  README.md  .env.example  docker-compose.yml
├── docs/ (openapi.yaml, MANUAL_PROGRAMADOR.md, evidencias/)
├── db/ (migrations/NNN_*.sql, seeds/*.sql, run.js)
├── backend/src/
│   ├── app.js  server.js
│   ├── config/ (constants.js, env.js)
│   ├── middleware/ (auth.js, roles.js, validate.js, errors.js)
│   ├── modules/{auth,users,profiles,projects,matching,applications,notifications,reports,admin,catalog}/
│   │     (cada módulo: routes.js, controller.js, service.js, schemas.js)
│   ├── repositories/  adapters/ (redis.js, audit.js, mailer.js, queue.js)
│   └── __tests__/
├── frontend/src/
│   ├── design/ (tokens.css, base.css)  components/  layouts/  pages/{auth,student,teacher,admin}/
│   ├── services/ (api.js)  hooks/  context/ (AuthContext.jsx)  router.jsx  main.jsx
│   └── __tests__/
└── loadtest/ (k6.js, seed-1000.js)
```

## A.4 Reglas de arquitectura (obligatorias)
1. **Capas:** ruta → controlador → servicio → repositorio. Los controladores no tocan SQL. Los servicios no conocen Express.
2. **Matching aislado:** `modules/matching` no importa Express ni `pg`; recibe datos y devuelve resultados (funciones puras). Tres funciones: `calcularSimilitud`, `ponderar`/`calcularCompatibilidad`, `generarRanking`. Interfaz `AlgoritmoMatching` (patrón Strategy) con la implementación `SimilitudPonderada`.
3. **Constantes en un solo archivo** (`config/constants.js`): niveles, pesos, estados, tope de penalización. Nunca números mágicos en las funciones.
4. **Respuestas de error uniformes:** `{ "error": { "code": "STRING", "message": "texto en español", "details": [] } }`.
5. **Seguridad:** contraseñas con bcryptjs (cost 10), JWT con `jti` y sesión en Redis (revocable), `helmet`, CORS restringido por variable de entorno, rate limit en `/api/auth/*`, validación zod en toda entrada, autorización por rol **y** por recurso (un docente solo ve candidatos de sus proyectos; un estudiante solo ve lo suyo). Registro solo con correo `@uptc.edu.co`. Nunca registrar contraseñas ni tokens en logs.
6. **Auditoría:** cada postulación, cambio de estado, ejecución de matching y cambio de rol escribe un evento en MongoDB (`timestamp`, `usuario`, `tipo`, `datos`).
7. **Asincronía:** el recálculo de matching y el envío de correos van por cola BullMQ; la petición HTTP no espera.
8. **Datos personales (Ley 1581/2012):** el registro exige aceptar el consentimiento y guarda `consentimiento_datos_at`.
9. **Sin secretos en el repositorio.** Todo por `.env`; mantener `.env.example` actualizado.

## A.5 Convenciones
- Nombres: camelCase (JS), PascalCase (componentes/clases), snake_case (tablas y columnas SQL).
- Commits con Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`, `refactor:`). **Un commit por tarea** y mensaje en inglés o español, consistente.
- Ramas: trabajar en `develop`; una rama `feature/fase-N` por fase y merge a `develop` al cerrarla; etiqueta `vN.0.0` al cerrar cada fase.
- ESLint con regla `complexity` en máximo 10. Prettier obligatorio.
- Comentarios: explican el "por qué", no el "qué".

## A.6 Forma de trabajo del agente
- Trabaja **fase por fase, en orden**. No empieces la fase N+1 hasta que todos los criterios de la fase N pasen.
- Al terminar cada tarea: ejecuta sus comandos de verificación; si fallan, corrige y repite. No marques una tarea como hecha si no pasó.
- Al terminar cada fase: actualiza `PROGRESS.md` (qué se hizo, qué comandos se corrieron, resultado, pendientes) y haz el commit y la etiqueta.
- Si falta información que no está en este plan, toma la decisión más simple y razonable, anótala en `PROGRESS.md` en la sección "Decisiones", y continúa. Solo detente si algo bloquea de verdad.
- No inventes resultados: toda cifra que vaya a `docs/evidencias/` debe salir de ejecutar la herramienta.

---

# PARTE B — DISEÑO DETALLADO

## B.1 Esquema de base de datos (PostgreSQL 15)
Archivo `db/migrations/001_schema.sql`:

```sql
CREATE TABLE usuario (
  id_usuario SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE CHECK (email ~* '@uptc\.edu\.co$'),
  codigo_estudiantil VARCHAR(20) UNIQUE,
  contrasena_hash VARCHAR(100) NOT NULL,
  rol VARCHAR(15) NOT NULL CHECK (rol IN ('ESTUDIANTE','DOCENTE','COORDINADOR','ADMINISTRADOR')),
  programa VARCHAR(100),
  semestre SMALLINT CHECK (semestre BETWEEN 1 AND 12),
  departamento VARCHAR(100),
  area_investigacion VARCHAR(120),
  estado VARCHAR(10) NOT NULL DEFAULT 'ACTIVO' CHECK (estado IN ('ACTIVO','INACTIVO')),
  consentimiento_datos_at TIMESTAMPTZ NOT NULL,
  fecha_registro TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE competencia (
  id_competencia SERIAL PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE,
  categoria VARCHAR(50) NOT NULL,
  descripcion TEXT,
  estado VARCHAR(10) NOT NULL DEFAULT 'ACTIVA' CHECK (estado IN ('ACTIVA','INACTIVA'))
);

-- nivel_dominio guarda el puntaje del nivel: 40 Básico, 65 Intermedio, 85 Avanzado, 100 Experto
CREATE TABLE usuario_competencia (
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  id_competencia INT NOT NULL REFERENCES competencia(id_competencia),
  nivel_dominio SMALLINT NOT NULL CHECK (nivel_dominio IN (40,65,85,100)),
  PRIMARY KEY (id_usuario, id_competencia)
);

CREATE TABLE interes (
  id_interes SERIAL PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE
);
CREATE TABLE usuario_interes (
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  id_interes INT NOT NULL REFERENCES interes(id_interes),
  PRIMARY KEY (id_usuario, id_interes)
);

CREATE TABLE proyecto (
  id_proyecto SERIAL PRIMARY KEY,
  id_docente INT NOT NULL REFERENCES usuario(id_usuario),
  titulo VARCHAR(160) NOT NULL,
  descripcion TEXT NOT NULL,
  area VARCHAR(100) NOT NULL,
  duracion_semanas SMALLINT CHECK (duracion_semanas > 0),
  cupos SMALLINT NOT NULL DEFAULT 1 CHECK (cupos > 0),
  estado VARCHAR(12) NOT NULL DEFAULT 'BORRADOR'
    CHECK (estado IN ('BORRADOR','ABIERTO','EN_REVISION','CERRADO','FINALIZADO')),
  fecha_publicacion TIMESTAMPTZ
);

CREATE TABLE requisito_competencia (
  id_proyecto INT NOT NULL REFERENCES proyecto(id_proyecto) ON DELETE CASCADE,
  id_competencia INT NOT NULL REFERENCES competencia(id_competencia),
  peso VARCHAR(11) NOT NULL CHECK (peso IN ('OBLIGATORIO','DESEABLE','OPCIONAL')),
  PRIMARY KEY (id_proyecto, id_competencia)
);

CREATE TABLE postulacion (
  id_postulacion SERIAL PRIMARY KEY,
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario),
  id_proyecto INT NOT NULL REFERENCES proyecto(id_proyecto),
  estado VARCHAR(11) NOT NULL DEFAULT 'PENDIENTE'
    CHECK (estado IN ('PENDIENTE','ACEPTADA','RECHAZADA','EN_REVISION')),
  fecha_postulacion TIMESTAMPTZ NOT NULL DEFAULT now(),
  fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (id_usuario, id_proyecto)
);

CREATE TABLE resultado_matching (
  id_resultado SERIAL PRIMARY KEY,
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  id_proyecto INT NOT NULL REFERENCES proyecto(id_proyecto) ON DELETE CASCADE,
  puntaje NUMERIC(5,2) NOT NULL CHECK (puntaje BETWEEN 0 AND 100),
  fecha_calculo TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (id_usuario, id_proyecto)
);

CREATE TABLE notificacion (
  id_notificacion SERIAL PRIMARY KEY,
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  tipo VARCHAR(30) NOT NULL,
  mensaje TEXT NOT NULL,
  leida BOOLEAN NOT NULL DEFAULT false,
  fecha TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_uc_usuario ON usuario_competencia(id_usuario);
CREATE INDEX idx_rc_proyecto ON requisito_competencia(id_proyecto);
CREATE INDEX idx_rm_proyecto_puntaje ON resultado_matching(id_proyecto, puntaje DESC);
CREATE INDEX idx_rm_usuario_puntaje ON resultado_matching(id_usuario, puntaje DESC);
CREATE INDEX idx_post_proyecto ON postulacion(id_proyecto, estado);
CREATE INDEX idx_notif_usuario ON notificacion(id_usuario, leida);
```

`db/run.js`: ejecuta en orden los `.sql` de `migrations/` y registra los aplicados en una tabla `schema_migrations`. Debe ser idempotente.

**Seeds (`db/seeds/`):**
- `01_catalogo.sql`: competencias del catálogo oficial (mínimo 25): Python, Java, JavaScript, React, Node.js, Bases de datos SQL, PostgreSQL, MongoDB, Docker, Git, Machine Learning, Ciberseguridad, Redes, DevOps, CI/CD, Pruebas de software, IoT, Sistemas Operativos, UML, Scrum, Linux, API REST, Estadística, Visión por computador, Procesamiento de lenguaje natural; e intereses: Inteligencia Artificial, Redes, Sistemas Operativos, IoT, Ciberseguridad, Ingeniería de Software, Ciencia de Datos.
- `02_demo.sql` (solo desarrollo): usuarios que reproducen los prototipos — admin; estudiantes **Camilo Andres** (7.º semestre; Python Avanzado, SQL Intermedio, Machine Learning Básico, Docker, React, Git), Camilo Sánchez, Luis Fernández, María López, Ana Torres, Luis Cárdenas; docentes **Dr. Pérez**, Dra. Lima, Dr. Torres; proyectos: "Seguridad en redes UPTC" (Java, Python, Ciberseguridad), "Sistema de recomendación académica" (Python, Machine Learning, SQL), "Automatización de pruebas de software" (Java, Python, DevOps), "IA aplicada a redes", "Desarrollo web UPTC", "IA Académica", "ML Campus", con postulaciones en distintos estados. Contraseña demo para todos: `Spams2026*` (hasheada con bcryptjs por un script de Node, no hardcodear el hash a mano).
- `loadtest/seed-1000.js`: genera 1000 estudiantes y 50 proyectos con competencias aleatorias para pruebas de carga.

## B.2 Algoritmo de matching (especificación exacta)
```
NIVEL  = { 40:'BASICO', 65:'INTERMEDIO', 85:'AVANZADO', 100:'EXPERTO' }   // el valor ES el puntaje
PESO   = { OBLIGATORIO: 1.0, DESEABLE: 0.7, OPCIONAL: 0.4 }
TOPE_FALTA_OBLIGATORIA = 50   // decisión provisional: confirmar con el docente

puntajeCompetencia(requisito, perfil) = perfil[idCompetencia] ?? 0
obtenido = Σ puntajeCompetencia * PESO[requisito.peso]
maximo   = Σ 100 * PESO[requisito.peso]
compat   = round2(obtenido / maximo * 100)
si algún requisito OBLIGATORIO no está en el perfil → compat = min(compat, TOPE_FALTA_OBLIGATORIA)
```
- No se ejecuta si el proyecto no tiene requisitos o el estudiante no tiene competencias: devuelve error controlado `PERFIL_INCOMPLETO`.
- Resultado siempre en [0, 100] con 2 decimales.
- `generarRanking(resultados)`: orden descendente por puntaje; desempate por antigüedad de registro.

**Casos de prueba obligatorios (escribirlos ANTES del código — TDD):**

| ID | Escenario | Esperado |
|---|---|---|
| MT-01 | Node.js (Obligatorio) + React (Deseable). Estudiante: Node 85, React 40 | **66.47** |
| MT-02 | Mismo proyecto. Estudiante: sin Node, React 40 | 28/170·100 = 16.47 sin tope; con tope → **16.47** (ya es menor a 50) |
| MT-03 | Estudiante con 100 en todo lo requerido | **100.00** |
| MT-04 | Proyecto sin requisitos | Error `PERFIL_INCOMPLETO` |
| MT-05 | 3 estudiantes, un proyecto | Ranking descendente correcto |
| MT-06 | Obligatoria ausente pero resto muy alto (p. ej. cálculo bruto 80) | **50.00** (tope) |

**Cuándo se recalcula (jobs BullMQ):**
- Estudiante guarda su perfil → recalcular contra todos los proyectos `ABIERTO`.
- Docente publica o edita requisitos → recalcular contra todos los estudiantes activos.
- Guardar en tabla `resultado_matching` con `UPSERT`. Invalidar caché Redis (`ranking:proyecto:{id}`, `matches:estudiante:{id}`), TTL 5 min.

## B.3 Contrato de la API
Prefijo `/api`. JSON. Autenticación `Authorization: Bearer <jwt>`. Documentar todo en `docs/openapi.yaml` **antes** de implementar cada módulo; servir Swagger en `/api/docs`. Paginación `?page=1&limit=20` donde aplique.

| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| POST | /auth/register | público | Registro (correo @uptc.edu.co, consentimiento obligatorio). Solo crea ESTUDIANTE o DOCENTE |
| POST | /auth/login | público | Acepta `identificador` = correo o código estudiantil + `contrasena` + `recordarme`. Devuelve token y usuario (con `rol`) |
| POST | /auth/logout | autenticado | Revoca la sesión en Redis |
| POST | /auth/forgot-password | público | Envía correo con enlace (respuesta idéntica exista o no el correo) |
| POST | /auth/reset-password | público | Cambia la contraseña con token de un solo uso |
| GET | /me/summary | ESTUDIANTE | % perfil, nº competencias, nº matches activos, top 3 proyectos recomendados |
| GET/PUT | /me/profile | ESTUDIANTE | Datos, competencias con nivel e intereses (guardado atómico) |
| GET | /catalog/competencias | autenticado | Catálogo activo (con `?q=`) |
| GET | /catalog/intereses | autenticado | Intereses |
| GET | /projects | autenticado | Proyectos ABIERTOS (filtros `area`, `q`) |
| GET | /projects/:id | autenticado | Detalle con requisitos |
| POST | /projects | DOCENTE | Crea proyecto con requisitos y pesos |
| PUT | /projects/:id | DOCENTE (dueño) | Edita y cambia estado |
| GET | /projects/mine | DOCENTE | Sus proyectos con conteo de candidatos |
| GET | /matches/student/:id | ESTUDIANTE (propio) | Proyectos compatibles ordenados por % |
| GET | /matches/project/:id | DOCENTE (dueño), ADMIN | Candidatos ordenados por % con competencias |
| POST | /applications | ESTUDIANTE | Postularse (no duplicar, proyecto ABIERTO, cupos) |
| GET | /applications/mine | ESTUDIANTE | Historial y estados |
| PUT | /applications/:id | DOCENTE (dueño) | Cambia estado a ACEPTADA, RECHAZADA o EN_REVISION |
| GET | /notifications | autenticado | Propias, `?unread=true` |
| PUT | /notifications/:id/read | autenticado | Marcar leída |
| GET | /reports/metrics | ADMIN, COORDINADOR | Usuarios registrados (+ esta semana), proyectos activos (+ nuevos), % efectividad, asignaciones totales |
| GET | /reports/matchings?days=7 | ADMIN, COORDINADOR | Matchings por día |
| GET | /reports/recent | ADMIN, COORDINADOR | Últimos matchings (estudiante, proyecto, docente, %, estado) |
| GET | /audit/live | ADMIN, COORDINADOR | Últimos 20 eventos de MongoDB |
| CRUD | /admin/users | ADMIN | Crear, editar, desactivar, cambiar rol, resetear contraseña |
| CRUD | /admin/catalog | ADMIN, COORDINADOR | Competencias del catálogo |
| GET | /health | público | `{status:"ok"}` con chequeo de Postgres, Redis y Mongo |
| GET | /metrics | interno | Métricas Prometheus |

**Definiciones de negocio:**
- `% efectividad matching` = postulaciones ACEPTADAS ÷ postulaciones totales × 100 (0 si no hay).
- `% perfil completo` = datos básicos completos (nombre, programa, semestre) **30** + `min(nº competencias, 5)/5 × 50` + al menos un interés **20**.
- `asignaciones totales` = postulaciones ACEPTADAS del semestre actual.
- Un docente al aceptar una postulación: validar `cupos`; al llenarse los cupos, el proyecto pasa a `CERRADO`.

## B.4 Diseño del frontend (fiel a los prototipos)

**Tokens (`design/tokens.css`)** — valores aproximados tomados de las capturas; ajustar si hace falta:
```
--navy:#1b2559;  --navy-deep:#141c47;  --gold:#c9a84c;  --blue:#2f5eb8;
--bg:#f4f6fb;    --card:#ffffff;       --text:#1b2559; --muted:#7a86a8;
--green:#1fa571; --amber:#c9a24a;      --red:#d9534f;   --border:#e3e8f3;
--font-serif:'Crimson Pro',Georgia,serif;  --font-mono:'JetBrains Mono',monospace;
```
Fuentes con `@fontsource/crimson-pro` y `@fontsource/jetbrains-mono` (locales, para que no dependan de internet).

**Layout general:** barra superior azul marino con logo `SPAMS` (mono, dorado), enlaces centrales con subrayado dorado en el activo, y a la derecha avatar con iniciales + nombre. Menú lateral azul marino con secciones (`PANEL`, `CONFIG`, `MENÚ`, `MÁS`), ítem activo con fondo más claro y borde dorado a la izquierda. Contenido sobre fondo `--bg`, tarjetas blancas con radio pequeño, sombra suave y **borde superior de color** en las tarjetas de estadísticas.

**Componentes (en `components/`):** `Button` (primario azul / contorno), `Input`, `Tag`, `StatusBadge` (mapa: ABIERTO→verde, ACEPTADA→verde, EN_REVISION→ámbar, PENDIENTE→ámbar, RECHAZADA→rojo, CERRADO→gris), `MatchBadge` (≥85 verde, 70–84 ámbar, <70 rojo; texto grande en serif), `StatCard` (etiqueta en mayúsculas, valor grande, subtexto con flecha), `ProgressBar`, `CompetenciaBar` (nombre, barra proporcional al nivel, etiqueta Básico/Intermedio/Avanzado), `DataTable`, `ProjectCard` (borde izquierdo de color, título, descripción, tags, contador de candidatos, botón "VER TODOS LOS CANDIDATOS →"), `BarChart` (SVG propio, sin librerías), `Sidebar`, `Topbar`, `Skeleton`, `EmptyState`, `Toast`.

**Pantallas** (las 5 con prototipo + las derivadas en el mismo estilo):

| Rol | Ruta | Pantalla | Fuente |
|---|---|---|---|
| Público | /login | Iniciar sesión: campo código/correo, contraseña, "Recordarme", "¿Olvidó su contraseña?", INGRESAR, REGISTRARSE. **Sin selector de rol**: el rol viene del servidor | Prototipo |
| Público | /registro, /recuperar | Registro con consentimiento de datos; recuperar contraseña | Derivada |
| Estudiante | /estudiante | Dashboard: "¡Bienvenido, {nombre}!", tarjetas (Perfil completo con barra, Competencias, Matches activos), Acciones rápidas, tabla Proyectos Recomendados (proyecto, % match, estado) + "VER MÁS" | Prototipo |
| Estudiante | /estudiante/perfil | Perfil de competencias: avatar, nombre, programa y semestre; competencias con barra y nivel; selector para agregar competencia del catálogo con nivel; intereses; GUARDAR CAMBIOS / CANCELAR | Prototipo |
| Estudiante | /estudiante/proyectos, /proyectos/:id | Lista y detalle con requisitos y % de compatibilidad; botón Postularme | Derivada |
| Estudiante | /estudiante/historial | Postulaciones y estados | Derivada |
| Estudiante | /notificaciones | Lista, marcar leída | Derivada |
| Docente | /docente | "Mis Proyectos Activos" con ProjectCards y botón "+ Nuevo proyecto" | Prototipo |
| Docente | /docente/proyectos/nuevo, /:id/editar | Formulario con filas repetibles de requisito (competencia + peso), hasta 20 | Derivada (sección 6) |
| Docente | /docente/proyectos/:id/candidatos | Ranking de candidatos con % y competencias; botones Aceptar / Rechazar / En revisión | Derivada |
| Admin/Coord. | /admin | Dashboard Administrativo: 4 StatCards (Usuarios registrados, Proyectos activos, % Efectividad matching, Asignaciones totales), gráfico "Matchings Realizados" (últimos 7 días), "Actividad en Vivo" (polling cada 15 s), tabla "Últimos Matchings Realizados" y botón "+ Nuevo usuario" | Prototipo |
| Admin | /admin/usuarios, /proyectos, /matchings, /catalogo, /reportes | Tablas con búsqueda y acciones | Derivada |

**Comportamiento transversal del frontend:**
- `AuthContext` guarda el token en memoria + `sessionStorage` (o `localStorage` si marcó "Recordarme"); renueva el estado al recargar llamando a `/me`.
- Rutas protegidas por rol (`RequireRole`); si el rol no coincide redirige al dashboard de su rol.
- Todo fetch pasa por `services/api.js` (agrega token, maneja 401 → logout, traduce el formato de error a un mensaje).
- Estados de carga con `Skeleton`, estados vacíos, errores con mensaje en español y reintento. Pensado para internet lento del campus.
- Responsive: en pantallas <768 px el menú lateral se vuelve menú desplegable y las tablas se desplazan horizontalmente dentro de su contenedor.
- Accesibilidad básica: etiquetas `label` en inputs, foco visible, contraste suficiente, navegación por teclado.

---

# PARTE C — FASES DE EJECUCIÓN

> Cada fase termina con: todos los criterios en verde, `PROGRESS.md` actualizado, commit, merge a `develop` y etiqueta `vN.0.0`.

## FASE 0 — Cimientos
**Tareas**
1. Inicializar git (`main`, `develop`), `.gitignore`, `.editorconfig`, `README.md` inicial, `AGENTS.md` (Parte A) y `PROGRESS.md`.
2. `docker-compose.yml` con servicios: `postgres:15`, `redis:7`, `mongo:6`, `mailpit`, `api` (Dockerfile del backend), `web` (build de Vite servido con NGINX). Perfil `monitoring`: `prometheus` y `grafana`. Healthchecks en las bases. Volúmenes con nombre. `.env.example` con todas las variables.
3. Backend: `package.json` ("type":"module"), Express mínimo con `/health` (verifica Postgres, Redis y Mongo), logger pino, manejo de errores uniforme, `config/env.js` validando variables con zod.
4. Frontend: Vite + React, `design/tokens.css`, `base.css`, fuentes locales, router vacío, `Button` y `Input`.
5. `db/run.js`, migración 001 y seeds 01 y 02.
6. ESLint + Prettier (backend y frontend), Jest y Vitest configurados con una prueba de humo cada uno. Scripts npm: `lint`, `test`, `dev`, `build`.
7. GitHub Actions `.github/workflows/ci.yml`: instala, `lint`, `test` y `build` en cada PR.

**Criterios de terminado**
- `docker compose up -d --build` levanta todo sin errores; `curl localhost:<API_PORT>/api/health` → `{"status":"ok"}` con las tres bases en "up".
- `node db/run.js` aplica migraciones y seeds; ejecutarlo dos veces no falla.
- `npm run lint && npm test` pasan en backend y frontend.

## FASE 1 — Autenticación y perfiles (RF01, RF02, RF03)
**Tareas**
1. Módulo `auth`: register, login, logout, forgot/reset-password; sesión en Redis con `jti`; rate limit; dominio @uptc.edu.co; consentimiento.
2. Middlewares `auth` (verifica token + sesión viva) y `roles`.
3. Módulos `catalog` y `profiles`: `GET/PUT /me/profile`, catálogos, cálculo del % de perfil, `GET /me/summary` (por ahora sin matches reales: lista vacía).
4. OpenAPI de estos endpoints.
5. Frontend: `AuthContext`, `RequireRole`, páginas Login, Registro, Recuperar, Dashboard Estudiante y Perfil de Competencias (fieles al prototipo), layouts por rol.
6. Auditoría: adaptador Mongo y eventos de login y cambio de perfil.

**Pruebas obligatorias (Jest/Supertest):** registro con correo no UPTC → 400; correo duplicado → 409; login correcto/ incorrecto; token revocado tras logout → 401; estudiante no puede entrar a ruta de admin → 403; `PUT /me/profile` rechaza nivel inválido; % de perfil con casos conocidos.
**Pruebas frontend:** login muestra errores; redirección por rol.

**Criterios de terminado:** flujo manual funciona: registrarse → login → llenar perfil → ver dashboard con el % correcto. Cobertura de `auth` y `profiles` ≥ 80 %.

## FASE 2 — Proyectos y catálogo (RF04, RF09, RF10)
**Tareas**
1. Módulo `projects`: CRUD con requisitos y pesos, estados, validación de dueño, `GET /projects/mine` con conteo de candidatos.
2. Módulo `admin`: CRUD de usuarios (con cambio de rol, desactivar, reset de contraseña) y del catálogo.
3. Frontend docente: "Mis Proyectos Activos" (ProjectCards), formulario de proyecto con filas de requisito.
4. Frontend admin: listados de usuarios, proyectos y catálogo con búsqueda; creación de usuario ("+ Nuevo usuario").
5. OpenAPI actualizado.

**Pruebas:** un docente no puede editar proyecto ajeno (403); requisito con competencia inexistente → 400; competencia desactivada no se puede usar; admin no puede quitarse su propio rol de admin si es el último.

**Criterios de terminado:** el Dr. Pérez crea un proyecto con 3 requisitos y aparece en su panel y en el listado de estudiantes. Cobertura ≥ 80 % en `projects` y `admin`.

## FASE 3 — Matching (RF05, RF06 parcial) ← núcleo del sistema
**Tareas**
1. **TDD:** escribir primero `matching.test.js` con MT-01 a MT-06 y verificar que fallan. Luego implementar `similitud.js`, `ponderar.js`, `ranking.js` y `strategies/SimilitudPonderada.js` con la interfaz `AlgoritmoMatching`.
2. `MatchingService` que carga datos vía repositorios, ejecuta la estrategia y guarda con UPSERT.
3. Jobs BullMQ de recálculo (disparados desde profiles y projects) con reintentos.
4. Endpoints `/matches/student/:id` y `/matches/project/:id` con caché Redis e invalidación.
5. Frontend: tabla "Proyectos Recomendados" real en el dashboard, lista y detalle de proyectos con `MatchBadge`, pantalla de candidatos del docente con ranking.
6. `loadtest/seed-1000.js` y `loadtest/k6.js`: 1000 perfiles, 200 usuarios concurrentes consultando matches.

**Criterios de terminado**
- MT-01 a MT-06 pasan; cobertura de `matching` ≥ 90 %.
- Con la base de 1000 perfiles, el cálculo de ranking de un proyecto responde con **P95 < 5 s** (RNF01); guardar la salida de k6.
- Al editar el perfil del estudiante, su lista de proyectos recomendados cambia (verificado por una prueba de integración).

## FASE 4 — Postulaciones, notificaciones y auditoría (RF06, RF07)
**Tareas**
1. Módulo `applications`: postular (no duplicadas, proyecto ABIERTO, cupos), historial, cambio de estado por el docente dueño, cierre del proyecto cuando se llenan los cupos.
2. Módulo `notifications`: notificaciones internas + correo SMTP (nodemailer, Mailpit en desarrollo) por cola; eventos: nuevo match alto (≥ 85 %), nueva postulación (al docente), cambio de estado (al estudiante).
3. Auditoría completa en MongoDB para postulaciones y cambios de estado; `GET /audit/live`.
4. Frontend: botón Postularme, Historial, Notificaciones (campana con contador en la barra superior), botones Aceptar / Rechazar / En revisión del docente.

**Pruebas:** postulación duplicada → 409; postular a proyecto cerrado → 409; estudiante no puede cambiar estados (403); al aceptar el último cupo el proyecto pasa a CERRADO; se envía correo (visible en Mailpit) y se registra el evento de auditoría.

**Criterios de terminado:** flujo completo demostrable: estudiante se postula → docente recibe correo → acepta → estudiante recibe correo → todo queda en la auditoría.

## FASE 5 — Reportes, administración y panel (RF08)
**Tareas**
1. Módulo `reports` con las definiciones de B.3 y SQL eficiente (sin N+1).
2. Frontend: Dashboard Administrativo fiel al prototipo (4 StatCards, gráfico de barras SVG de 7 días, Actividad en Vivo con polling, tabla de últimos matchings). Pantallas de Matchings y Reportes con exportación a CSV.
3. `prom-client`: histogramas de latencia por ruta, contador de errores, métrica de duración del matching; dashboard de Grafana provisionado por archivo.

**Criterios de terminado:** las cifras del dashboard coinciden con consultas SQL directas hechas a mano (comprobar 3 de ellas); `/api/metrics` expone las métricas y Grafana las muestra con `--profile monitoring`.

## FASE 6 — Calidad, seguridad, evidencias y entrega
**Tareas**
1. **Pruebas de BD:** script `db/__tests__/constraints.test.js` que verifica los casos BD-01 a BD-07 de la Tabla 12 del documento (correo duplicado, rol inválido, nivel inválido, puntaje > 100, estado inválido, llave foránea, hash bcrypt).
2. **Seguridad:** revisión contra OWASP Top 10: SQL parametrizado en todo el código, cabeceras con helmet, rate limiting, ninguna ruta sin `auth` excepto las públicas listadas, sin contraseñas ni tokens en logs. `npm audit --omit=dev` sin vulnerabilidades críticas ni altas (o documentar excepciones).
3. **E2E:** Playwright con 3 flujos de la sección 6 del documento: (1) estudiante registra competencias y ve matches, (2) docente publica proyecto y acepta candidato, (3) admin revisa el dashboard.
4. **Evidencias reales** en `docs/evidencias/` (cada una generada por herramienta, no escrita a mano):
   - `cobertura.txt` (Jest `--coverage`).
   - `lint.txt` (ESLint con regla `complexity`).
   - `loc.txt` (`cloc backend frontend`).
   - `duplicacion.txt` (`jscpd`).
   - `k6-resumen.txt` (media, desviación, P95, % errores; escenarios de 1000 perfiles y 200 usuarios).
   - `dependencias.txt` (versiones de `package.json`).
   - `tests-resumen.md` (casos MT-01…06, BD-01…07 con resultado real).
   - `metricas.md` con: líneas de código, complejidad máxima y promedio, % de duplicación, cobertura, número de casos y aprobación.
5. **Capturas de pantalla** de las 5 pantallas del prototipo ya implementadas, con datos demo, guardadas en `docs/evidencias/capturas/` (con Playwright).
6. **Documentación:** `README.md` (cómo levantar en 3 comandos), `docs/MANUAL_PROGRAMADOR.md` (requisitos, estructura, módulos, endpoints con enlace a Swagger, modelo de datos, cómo correr pruebas, cómo agregar una nueva estrategia de matching, variables de entorno, despliegue), `docs/openapi.yaml` completo.
7. **Despliegue de producción:** `docker-compose.prod.yml` (sin Mailpit, variables reales, NGINX con proxy a la API y cabeceras de seguridad), guía de despliegue en Ubuntu Server 22.04 en el manual.
8. **Cierre:** etiqueta `v1.0.0`, `PROGRESS.md` final con los comandos exactos para reproducir cada evidencia.

**Criterios de terminado (entrega)**
- En una máquina limpia con Docker: `git clone` → `cp .env.example .env` → `docker compose up -d --build` → `docker compose exec api node db/run.js` → la aplicación funciona con los datos demo en el navegador.
- `npm run lint`, `npm test` y `npm run e2e` pasan.
- Todos los archivos de `docs/evidencias/` existen y salen de ejecuciones reales.

---

# PARTE D — LISTA DE VERIFICACIÓN FINAL (RF/RNF → evidencia)

| Requisito | Cómo se demuestra |
|---|---|
| RF01 Registro | Pruebas de auth + E2E |
| RF02 Autenticación | Pruebas de auth y roles |
| RF03 Competencias | Pruebas de profiles + pantalla de perfil |
| RF04 Proyectos | Pruebas de projects + formulario docente |
| RF05 Matching | MT-01…06 + cobertura ≥ 90 % |
| RF06 Seguimiento | Historial, estados, candidatos |
| RF07 Notificaciones | Correo en Mailpit + notificaciones internas |
| RF08 Reportes | Dashboard admin + exportación CSV |
| RF09 Usuarios y roles | Pruebas de admin |
| RF10 Catálogo | Pruebas de catálogo |
| RNF01 < 5 s con 1000 perfiles | `k6-resumen.txt` |
| RNF02 Seguridad | helmet, bcrypt, JWT revocable, `npm audit`, revisión OWASP |
| RNF03 Fiabilidad | Restauración de backup documentada en el manual |
| RNF04 Disponibilidad | `/health`, Prometheus y Grafana |
| RNF05 Mantenibilidad | ESLint complexity ≤ 10, estructura por capas |
| RNF06 Portabilidad | Responsive + Docker; probado en Chrome y Firefox |
| RNF07 Usabilidad | Pantallas fieles a prototipos (la prueba con 5 usuarios la hace el autor, no el agente) |
| RNF09 Ley 1581 | Consentimiento en registro + `consentimiento_datos_at` |

---

# PROMPT INICIAL PARA OPENCODE

```
Lee AGENTS.md y PLAN.md completos. Ejecuta el plan comenzando por la FASE 0 y avanza fase por fase hasta la FASE 6, respetando las reglas de AGENTS.md: un commit por tarea, verificar con los comandos antes de continuar, actualizar PROGRESS.md al cerrar cada fase y no empezar una fase sin que la anterior cumpla todos sus criterios. Si algo no está especificado, toma la decisión más simple, anótala en PROGRESS.md y sigue. Al terminar cada fase, resúmeme en pocas líneas qué quedó hecho y qué comandos corriste.
```

> **Tip:** si OpenCode se corta o se queda sin contexto a mitad de camino, abre una sesión nueva y dile: *"Lee AGENTS.md, PLAN.md y PROGRESS.md y continúa desde la primera tarea pendiente."* Por eso `PROGRESS.md` es obligatorio.
