# SPAMS — Sistema de Emparejamiento Automático para Semilleros

Aplicación web que conecta estudiantes con proyectos de semilleros de investigación mediante un
algoritmo de *matching* por competencias. Desarrollada para la Escuela de Ingeniería de Sistemas de
la **UPTC Seccional Sogamoso**.

- **Roles:** ESTUDIANTE · DOCENTE · COORDINADOR · ADMINISTRADOR
- **Idioma:** español (Colombia)
- **Autor:** Luis Carlos Cardenas Gil

---

## 1. Características

- Registro restringido a correos `@uptc.edu.co`, con consentimiento obligatorio (Ley 1581/2012).
- Autenticación JWT con `jti` + sesión revocable en Redis, cierre de sesión y recuperación de
  contraseña por correo.
- Perfil de competencias por niveles (40 / 65 / 85 / 100) e intereses.
- Gestión de proyectos con requisitos de competencia ponderados (OBLIGATORIO / DESEABLE / OPCIONAL).
- Motor de *matching* puro y testeado, con ranking de candidatos por proyecto y de proyectos por
  estudiante.
- Postulaciones, cambio de estado y notificaciones.
- Panel administrativo con métricas, actividad en vivo (auditoría), reportes y exportación CSV.
- Auditoría en MongoDB, caché y colas en Redis (con degradación en línea si no hay Redis).
- Métricas Prometheus en `/api/metrics` y dashboard de Grafana.
- Documentación OpenAPI/Swagger en `/api/docs`.

---

## 2. Arquitectura

Capas: **ruta → controlador → servicio → repositorio**. Los controladores no contienen SQL y los
servicios no dependen de Express. El módulo `matching` es puro (sin Express ni pg).

| Capa | Tecnología |
|---|---|
| Lenguaje | JavaScript (ES modules), Node.js 20 LTS |
| Backend | Express 4, zod, jsonwebtoken, bcryptjs, helmet, cors, express-rate-limit, pino, pg, ioredis, bullmq, mongoose, nodemailer, prom-client, swagger-ui-express, yaml |
| Frontend | React 18 + Vite, React Router 6, CSS con variables, `@fontsource/*` |
| Datos | PostgreSQL 15 (transaccional), Redis 7 (caché/sesiones/colas), MongoDB 6 (auditoría) |
| Infra | Docker Compose, NGINX, Mailpit, Prometheus + Grafana |
| Pruebas | Jest + Supertest, Vitest + Testing Library, k6 |

```
Proyecto_Soft_2/
├── backend/                 # API Express
│   ├── src/
│   │   ├── config/          # constantes, env (zod), métricas
│   │   ├── db/              # pool PostgreSQL
│   │   ├── adapters/        # redis, mongo (auditoría), mailer, colas
│   │   ├── middleware/      # errores, validación, auth, roles
│   │   ├── repositories/    # acceso a datos (SQL)
│   │   ├── modules/         # auth, profiles, catalog, projects, matching,
│   │   │                    # applications, notifications, reports, admin
│   │   ├── app.js
│   │   └── server.js
│   ├── Dockerfile
│   └── package.json
├── frontend/                # SPA React + Vite
│   ├── src/
│   │   ├── components/      # UI y layout
│   │   ├── context/         # AuthContext
│   │   ├── pages/           # auth, student, teacher, admin
│   │   ├── services/        # api, roles
│   │   └── App.jsx
│   ├── nginx.conf
│   └── Dockerfile
├── db/
│   ├── migrations/          # esquema SQL versionado
│   ├── seeds/               # catálogo + datos demo
│   └── run.js               # migraciones + seeds
├── docs/                    # OpenAPI y manual del programador
├── monitoring/              # Prometheus + Grafana provisioning
├── loadtest/                # seed masivo y prueba k6
├── docker-compose.yml       # desarrollo
├── docker-compose.prod.yml  # producción
└── .env.example
```

---

## 3. Requisitos

- **Docker** + Docker Compose (recomendado), o
- **Node.js 20+** y **npm**, con PostgreSQL 15, Redis 7 y MongoDB 6 accesibles.
- Puertos libres: `4000` (API), `5173` (Vite), `8080` (web dockerizada), `5432`, `6379`, `27017`,
  `8025` (Mailpit), `9090`/`3001` (monitoreo).

---

## 4. Inicio rápido

### 4.1 Todo con Docker (recomendado)

```bash
# 1. Crear el archivo de entorno
copy .env.example .env        # Windows
# cp .env.example .env        # Linux/macOS

# 2. Levantar la infraestructura y las aplicaciones
docker compose up -d --build

# 3. Aplicar migraciones y datos demo
docker compose exec api node ../db/run.js
```

Servicios disponibles:

| Servicio | URL |
|---|---|
| Aplicación web | http://localhost:8080 |
| API | http://localhost:4000/api |
| Swagger UI | http://localhost:4000/api/docs |
| Healthcheck | http://localhost:4000/api/health |
| Mailpit (correos) | http://localhost:8025 |
| Prometheus (perfil `monitoring`) | http://localhost:9090 |
| Grafana (perfil `monitoring`) | http://localhost:3001 (admin/admin) |

Monitoreo opcional:

```bash
docker compose --profile monitoring up -d
```

### 4.2 Desarrollo local (hot reload)

```bash
# Infraestructura de apoyo
docker compose up -d postgres redis mongo mailpit

# Variables de entorno (raíz del repo)
copy .env.example .env

# Backend
cd backend
npm install
npm run db:migrate
npm run dev            # http://localhost:4000

# Frontend (otra terminal)
cd frontend
npm install
npm run dev            # http://localhost:5173
```

Vite redirige `/api` a `http://localhost:4000`. Si el backend no está disponible, la app degrada
Redis/Mongo a memoria y sigue arrancando; solo PostgreSQL es obligatorio para datos reales.

Para sembrar **solo el catálogo** (sin usuarios demo):

```bash
SKIP_DEMO=1 npm run db:migrate
```

---

## 5. Variables de entorno

Definidas en `.env.example` (raíz). Copiar a `.env` y ajustar. **Nunca** subir `.env` al repo.

| Variable | Descripción | Ejemplo |
|---|---|---|
| `NODE_ENV` | Entorno | `development` |
| `API_PORT` | Puerto de la API | `4000` |
| `CORS_ORIGIN` | Orígenes permitidos (coma) | `http://localhost:5173` |
| `DATABASE_URL` | Conexión PostgreSQL | `postgres://spams:spams@localhost:5432/spams` |
| `REDIS_URL` | Conexión Redis | `redis://localhost:6379` |
| `MONGO_URL` | Conexión MongoDB | `mongodb://localhost:27017/spams` |
| `JWT_SECRET` | Secreto de firma JWT | *(obligatorio en prod)* |
| `JWT_EXPIRES_IN` | Vigencia del token | `7d` |
| `BCRYPT_ROUNDS` | Costo de bcrypt | `10` |
| `SMTP_HOST` / `SMTP_PORT` | Servidor SMTP | `localhost` / `1025` |
| `SMTP_USER` / `SMTP_PASS` | Credenciales SMTP | — |
| `SMTP_FROM` | Remitente | `SPAMS <no-reply@spams.local>` |
| `FRONTEND_URL` | URL usada en correos | `http://localhost:5173` |
| `RATE_LIMIT_*` | Límites generales | `900000` / `100` |
| `AUTH_RATE_LIMIT_MAX` | Límite en `/api/auth/*` | `20` |
| `SEED_DEMO_PASSWORD` | Contraseña de usuarios demo | `Spams2026*` |

---

## 6. Base de datos

`db/run.js` aplica migraciones de forma idempotente (tabla `schema_migrations`) y luego los seeds.
También puede ejecutarse desde el backend con `npm run db:migrate`.

```bash
node db/run.js                 # migraciones + catálogo + demo
SKIP_DEMO=1 node db/run.js     # migraciones + catálogo únicamente
```

- `db/migrations/001_schema.sql`: usuarios, competencias, intereses, proyectos, requisitos,
  postulaciones, resultados de matching y notificaciones.
- `db/migrations/002_password_reset.sql`: tokens de recuperación.
- `db/seeds/01_catalogo.sql`: 25 competencias y 7 intereses.
- `db/seeds/02_demo.js`: usuarios, proyectos, postulaciones y matchings de ejemplo.

### Credenciales demo

Contraseña para todos: **`Spams2026*`**

| Rol | Correo |
|---|---|
| Administrador | `admin@uptc.edu.co` |
| Coordinador | `coordinador@uptc.edu.co` |
| Docente | `perez@uptc.edu.co` |
| Docente | `lima@uptc.edu.co` |
| Docente | `torres@uptc.edu.co` |
| Estudiante | `camilo@uptc.edu.co` |
| Estudiante | `camilo.sanchez@uptc.edu.co` |
| Estudiante | `luis.fernandez@uptc.edu.co` |
| Estudiante | `maria.lopez@uptc.edu.co` |
| Estudiante | `ana.torres@uptc.edu.co` |
| Estudiante | `luis.cardenas@uptc.edu.co` |

---

## 7. Algoritmo de matching

Para cada par (estudiante, proyecto):

1. Se compara cada requisito con el nivel del estudiante en esa competencia:
   `aporte = peso × (nivel / 100)`, con pesos `OBLIGATORIO = 1.0`, `DESEABLE = 0.7`,
   `OPCIONAL = 0.4`.
2. El puntaje es `100 × Σ aportes / Σ pesos`.
3. Si falta una competencia **OBLIGATORIA**, el puntaje se limita a **50**.
4. Si el proyecto no tiene requisitos o el estudiante no tiene competencias, se reporta
   `PERFIL_INCOMPLETO`.
5. El ranking ordena por puntaje descendente y desempata por fecha de registro ascendente.

El motor vive aislado en `backend/src/modules/matching` y se prueba con Jest
(`matching.test.js`, `profile-score.test.js`).

---

## 8. Endpoints principales

Documentación completa e interactiva en **`/api/docs`** (`docs/openapi.yaml`).

| Método | Ruta | Rol |
|---|---|---|
| POST | `/api/auth/register` | público |
| POST | `/api/auth/login` | público |
| POST | `/api/auth/logout` | autenticado |
| POST | `/api/auth/forgot-password` | público |
| POST | `/api/auth/reset-password` | público |
| GET | `/api/auth/me` | autenticado |
| GET/PUT | `/api/me/profile` | ESTUDIANTE |
| GET | `/api/me/summary` | ESTUDIANTE |
| GET | `/api/catalog/competencias` | autenticado |
| GET | `/api/catalog/intereses` | autenticado |
| GET | `/api/projects` | autenticado |
| GET | `/api/projects/mine` | DOCENTE |
| GET | `/api/projects/:id` | autenticado |
| POST | `/api/projects` | DOCENTE |
| PUT | `/api/projects/:id` | DOCENTE |
| GET | `/api/matches/student/:id` | ESTUDIANTE |
| GET | `/api/matches/project/:id` | DOCENTE / ADMIN |
| POST | `/api/applications` | ESTUDIANTE |
| GET | `/api/applications/mine` | ESTUDIANTE |
| GET | `/api/applications/project/:id` | DOCENTE |
| PUT | `/api/applications/:id` | DOCENTE |
| GET | `/api/notifications` | autenticado |
| PUT | `/api/notifications/:id/read` | autenticado |
| GET | `/api/reports/metrics` | ADMIN / COORDINADOR |
| GET | `/api/reports/matchings` | ADMIN / COORDINADOR |
| GET | `/api/reports/recent` | ADMIN / COORDINADOR |
| GET | `/api/audit/live` | ADMIN / COORDINADOR |
| GET | `/api/admin/users` | ADMIN / COORDINADOR |
| POST | `/api/admin/users` | ADMIN / COORDINADOR |
| PUT | `/api/admin/users/:id` | ADMIN / COORDINADOR |
| DELETE | `/api/admin/users/:id` | ADMIN / COORDINADOR |
| POST | `/api/admin/users/:id/reset-password` | ADMIN / COORDINADOR |
| GET/POST | `/api/admin/catalog` | ADMIN / COORDINADOR |
| PUT | `/api/admin/catalog/:id` | ADMIN / COORDINADOR |
| GET | `/api/admin/projects` | ADMIN / COORDINADOR |
| GET | `/api/health` | público |
| GET | `/api/metrics` | público (Prometheus) |

Formato de error uniforme:

```json
{ "error": { "code": "CODIGO", "message": "Mensaje en español", "details": [] } }
```

---

## 9. Pruebas

```bash
# Backend: unitarias de matching y validación (sin BD)
cd backend
npm test
npm run lint

# Backend: pruebas de restricciones de BD (requieren PostgreSQL)
$env:RUN_DB_TESTS="1"; npm test        # PowerShell
# RUN_DB_TESTS=1 npm test              # bash

# Frontend
cd frontend
npm test
npm run lint
npm run build
```

### Prueba de carga (k6)

```bash
# 1. Sembrar 1000 estudiantes y proyectos
node loadtest/seed-1000.js

# 2. Ejecutar k6 (requiere k6 instalado)
k6 run loadtest/k6.js
```

---

## 10. Despliegue en la nube

### 10.1 VPS con Docker Compose (recomendado)

1. Provisionar un servidor (Ubuntu 22.04+, 2 vCPU / 4 GB RAM) e instalar Docker + Compose.
2. Clonar el repositorio y crear `.env` de producción con secretos reales:

   ```bash
   cp .env.example .env
   # Editar: JWT_SECRET, POSTGRES_PASSWORD, SMTP_*, CORS_ORIGIN, FRONTEND_URL
   ```

3. Ajustar `docker-compose.prod.yml` si se usan bases gestionadas (ver 10.2).
4. Levantar y migrar:

   ```bash
   docker compose -f docker-compose.prod.yml up -d --build
   docker compose -f docker-compose.prod.yml exec api node ../db/run.js
   ```

5. Colocar un proxy TLS (Caddy/Traefik/NGINX) delante del puerto `80` del servicio `web`, con
   certificados automáticos. Ejemplo con Caddy:

   ```
   spams.midominio.edu.co {
     reverse_proxy localhost:80
   }
   ```

6. Configurar respaldos de `pgdata`, `redisdata` y `mongodata` (o de las bases gestionadas).

> En producción use `NODE_ENV=production`, un `JWT_SECRET` largo y aleatorio, y un SMTP real
> (Mailpit es solo para desarrollo).

### 10.2 Bases gestionadas (Neon / Render / Atlas / Upstash)

Puede sustituir los contenedores por servicios administrados y desplegar la API y el frontend por
separado:

| Componente | Opción sugerida |
|---|---|
| PostgreSQL | Neon, Supabase, RDS |
| Redis | Upstash, ElastiCache |
| MongoDB | MongoDB Atlas |
| API | Render / Railway / Fly.io (Dockerfile `backend/Dockerfile`) |
| Frontend | Render Static Site / Vercel / Netlify (`npm run build`, salida `dist/`) |

En ese caso:

- Defina `DATABASE_URL`, `REDIS_URL`, `MONGO_URL`, `JWT_SECRET`, `CORS_ORIGIN` y `FRONTEND_URL` en el
  panel del proveedor.
- Para el frontend, configure `VITE_API_URL=https://api.midominio.edu.co/api` antes del build (o deje
  el proxy `/api` si usa el contenedor NGINX).
- Ejecute las migraciones una vez con `node db/run.js` (desde la API o un *job* de release).
- El backend requiere `docs/` y `db/` en la imagen (ya incluidos en el Dockerfile).

### 10.3 Monitoreo

- Prometheus scrapea `api:4000/api/metrics` (`monitoring/prometheus.yml`).
- Grafana aprovisiona el datasource y el dashboard `SPAMS` automáticamente
  (`monitoring/grafana/provisioning`).
- En producción, restrinja `/api/metrics` a la red interna o a Prometheus.

---

## 11. Seguridad y privacidad

- Contraseñas con bcryptjs (costo 10); nunca se registran en logs.
- JWT con `jti` y sesión revocable en Redis; `logout` invalida la sesión.
- `helmet`, CORS por variable de entorno y *rate limiting* en `/api/auth/*`.
- Validación de toda entrada con zod; autorización por rol y por recurso.
- Registro solo con `@uptc.edu.co` y consentimiento obligatorio con `consentimiento_datos_at`.
- Auditoría de postulaciones, cambios de estado, matching y cambios de rol en MongoDB.
- Secretos solo por `.env`; `.env` está en `.gitignore`.

---

## 12. Solución de problemas

| Síntoma | Causa / solución |
|---|---|
| `Falta DATABASE_URL` | No existe `.env` en la raíz o falta la variable. |
| API arranca pero sin caché/colas | Redis/Mongo no disponibles: se usa degradación en memoria. |
| `docker compose exec api node ../db/run.js` falla | El servicio `postgres` aún no está *healthy*; esperar o revisar `docker compose logs postgres`. |
| Frontend no llama a la API | Verifique el proxy de Vite o `VITE_API_URL`; revise `CORS_ORIGIN`. |
| Correos no llegan | En desarrollo abra Mailpit en http://localhost:8025. |
| 401 tras reiniciar | La sesión en Redis se perdió (o el token expiró); vuelva a iniciar sesión. |

---

## 13. Autor

Luis Carlos Cardenas Gil — Escuela de Ingeniería de Sistemas, UPTC Seccional Sogamoso.
