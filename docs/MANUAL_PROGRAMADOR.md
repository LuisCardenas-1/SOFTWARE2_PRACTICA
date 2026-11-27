# Manual del programador — SPAMS

Guía para extender y mantener el Sistema de Emparejamiento Automático para Semilleros.

---

## 1. Visión general

SPAMS es una aplicación web con backend Express (API REST) y frontend React (SPA). El backend se
organiza en capas estrictas:

```
ruta → controlador → servicio → repositorio → base de datos
```

- **Ruta:** define método, path, middlewares (auth, roles, validación) y controlador.
- **Controlador:** traduce HTTP ↔ servicio. No contiene SQL ni lógica de negocio.
- **Servicio:** lógica de negocio, orquestación, transacciones, caché y auditoría. No conoce
  Express.
- **Repositorio:** único lugar con SQL/consultas a PostgreSQL.
- **Adaptadores:** Redis, MongoDB (auditoría), correo y colas. Todos degradan si el servicio no
  está disponible.

El módulo `backend/src/modules/matching` es **puro**: no importa Express, `pg` ni adaptadores. Solo
recibe datos y calcula puntajes, lo que permite probarlo de forma aislada.

---

## 2. Puesta en marcha para desarrollo

```bash
docker compose up -d postgres redis mongo mailpit
copy .env.example .env

cd backend
npm install
npm run db:migrate
npm run dev

cd ../frontend
npm install
npm run dev
```

- API: http://localhost:4000/api — Swagger: http://localhost:4000/api/docs
- Frontend: http://localhost:5173 (proxy `/api` → 4000)
- Mailpit: http://localhost:8025

Comandos útiles:

| Comando | Dónde | Qué hace |
|---|---|---|
| `npm run dev` | backend | Servidor con `--watch` |
| `npm run start` | backend | Servidor de producción |
| `npm run lint` | backend/frontend | ESLint |
| `npm test` | backend | Jest (unitarias + supertest) |
| `npm run test:coverage` | backend | Cobertura |
| `npm run db:migrate` | backend | Migraciones + seeds |
| `npm test` | frontend | Vitest |
| `npm run build` | frontend | Build de producción |

---

## 3. Convenciones

- JavaScript ES modules, **sin TypeScript**.
- camelCase en JS, PascalCase en componentes React, snake_case en SQL.
- Constantes y números mágicos en `backend/src/config/constants.js`.
- ESLint con `complexity ≤ 10`; Prettier obligatorio.
- Sin comentarios que expliquen el “qué”; el código debe ser autoexplicativo.
- Mensajes de UI y API en **español (Colombia)**.
- Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`…).

---

## 4. Flujo de una petición (ejemplo)

`GET /api/matches/project/:id`:

1. `matching/routes.js` aplica `authenticate`, `requireRole('DOCENTE','ADMINISTRADOR')` y
   `validate({ params: idParam })`.
2. `matching/controller.js` verifica que el docente sea dueño del proyecto.
3. `matching/service.js` consulta caché (`ranking:proyecto:<id>`); si no existe, lee datos de los
   repositorios, calcula con la estrategia y ordena con `generarRanking`.
4. El controlador responde `{ data: [...] }` con el ranking.

---

## 5. Cómo agregar un módulo o endpoint

1. **Repositorio** (si hay nuevas consultas): cree o amplíe un archivo en
   `backend/src/repositories/*.repository.js`. Use `query()` o `withTransaction()` de
   `src/db/pool.js` y siempre parámetros (`$1`, `$2`), nunca concatenación.
2. **Servicio:** cree `backend/src/modules/<modulo>/service.js` con la lógica. Lance errores con
   `new AppError('CODIGO', 'Mensaje en español', status)`. Registre auditoría con
   `record({ usuario, tipo, datos })` cuando aplique.
3. **Esquemas:** defina validaciones zod en `schemas.js` (`body`, `params`, `query`).
4. **Controlador:** use `asyncHandler` y devuelva JSON. No acceda a la base de datos.
5. **Rutas:** monte el router en `src/app.js` con `app.use('/api/<modulo>', router)`.
6. **Documentación:** agregue la ruta a `docs/openapi.yaml`.
7. **Pruebas:** añada casos en `backend/src/__tests__` (unitarios para lógica pura, supertest para
   validación/roles).
8. **Frontend (si aplica):** agregue el método en la página o servicio y la ruta en `App.jsx` y
   `NAV` de `components/layout.jsx`.

### Plantilla mínima

```js
// routes.js
import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roles.js';
import { validate } from '../../middleware/validate.js';
import * as controller from './controller.js';
import { esquema } from './schemas.js';

const router = Router();
router.post('/', authenticate, requireRole('DOCENTE'), validate({ body: esquema }), controller.crear);
export default router;
```

---

## 6. Modelo de datos (PostgreSQL)

| Tabla | Propósito |
|---|---|
| `usuario` | Cuentas; email `@uptc.edu.co`, rol, estado, consentimiento |
| `competencia` | Catálogo de competencias (ACTIVA/INACTIVA) |
| `usuario_competencia` | Nivel del estudiante por competencia (40/65/85/100) |
| `interes` / `usuario_interes` | Intereses del estudiante |
| `proyecto` | Proyectos de semillero y estado |
| `requisito_competencia` | Competencias requeridas por proyecto y peso |
| `postulacion` | Postulación única por (estudiante, proyecto) y estado |
| `resultado_matching` | Puntaje calculado por par (estudiante, proyecto) |
| `notificacion` | Notificaciones al usuario |
| `schema_migrations` | Control de migraciones aplicadas |

Estados relevantes:

- Proyecto: `BORRADOR`, `ABIERTO`, `EN_REVISION`, `CERRADO`, `FINALIZADO`.
- Postulación: `PENDIENTE`, `ACEPTADA`, `RECHAZADA`, `EN_REVISION`.
- Peso: `OBLIGATORIO` (1.0), `DESEABLE` (0.7), `OPCIONAL` (0.4).

### Migraciones

Cree archivos numerados en `db/migrations` (`003_mi_cambio.sql`). `db/run.js` las aplica en orden
alfabético dentro de una transacción y las registra en `schema_migrations`. Nunca edite una
migración ya aplicada en producción: agregue una nueva.

---

## 7. Motor de matching

Archivos:

- `matching/similitud.js`: aporte por competencia.
- `matching/ponderar.js`: `calcularCompatibilidad(requisitos, perfil)`.
- `matching/ranking.js`: ordena por puntaje y desempata por fecha de registro.
- `matching/strategies/SimilitudPonderada.js`: estrategia por defecto.
- `matching/service.js`: recálculo, caché, notificaciones y auditoría.

Reglas:

```
aporte = peso × (nivel / 100)
puntaje = 100 × Σ aporte / Σ pesos
si falta una competencia OBLIGATORIA → puntaje = min(puntaje, 50)
si no hay requisitos o perfil → PERFIL_INCOMPLETO
```

Para cambiar el algoritmo, implemente una estrategia con el método `calcular(requisitos, perfil)` y
cámbiela en `service.js`. Mantenga la función pura para que las pruebas sigan siendo deterministas.

---

## 8. Autenticación y seguridad

- Registro: solo `@uptc.edu.co`; consentimiento obligatorio (`consentimiento_datos_at`).
- Contraseñas: bcryptjs con costo `BCRYPT_ROUNDS` (10 por defecto).
- JWT firmado con `JWT_SECRET`; incluye `sub`, `rol`, `email`, `nombre`, `jti`.
- Sesión en Redis (`setSession(jti, …)`) revocable: `authenticate` valida que el `jti` siga vivo.
- `logout` borra la sesión. Si Redis no está disponible, se usa un almacén en memoria (solo
  desarrollo).
- Autorización: `requireRole(...roles)` en rutas y validación por recurso en controladores/servicios
  (p. ej. un docente solo ve candidatos de sus proyectos).
- `helmet`, CORS por `CORS_ORIGIN`, rate limit global y específico en `/api/auth/*`.
- Valide **toda** entrada con zod; nunca confíe en el cliente.

Errores uniformes:

```json
{ "error": { "code": "CODIGO", "message": "Mensaje en español", "details": [] } }
```

---

## 9. Asincronía, auditoría y métricas

- **Colas:** `adapters/queue.js` usa BullMQ sobre Redis. Si Redis falla, ejecuta el manejador en
  línea (`registerHandler` + `enqueue`). Los correos se envían por `email:send`.
- **Auditoría:** `adapters/audit.js` escribe en MongoDB (`eventos`) y degrada a memoria. Registre
  postulaciones, cambios de estado, matching, cambios de rol, login/logout y reset de contraseña.
- **Métricas:** `config/metrics.js` expone `http_requests_total`, duración HTTP, errores y duración
  del matching en `/api/metrics`. Prometheus/Grafana se aprovisionan en `monitoring/`.
- **Salud:** `/api/health` reporta PostgreSQL, Redis y MongoDB; responde 503 si PostgreSQL cae.

---

## 10. Frontend

- `src/services/api.js`: cliente `fetch` con token (localStorage/sessionStorage) y evento
  `spams:unauthorized` en 401.
- `src/context/AuthContext.jsx`: login/logout/refresco del usuario.
- `src/hooks/useApi.js`: `useApi(path)` → `{ data, loading, error, reload }`. Acepta `null` para no
  consultar.
- `src/components/ui.jsx`: sistema de componentes (Button, Input, Select, Tag, StatusBadge,
  MatchBadge, StatCard, ProgressBar, CompetenciaBar, DataTable, ProjectCard, BarChart, Toast…).
- `src/components/layout.jsx`: `AuthShell`, `RequireRole`, `DashboardLayout`, `NAV` por rol.
- Rutas en `src/App.jsx`; los roles se protegen con `RequireRole`.
- Estilos con variables CSS en `src/design/tokens.css` y `base.css`. No se usa Tailwind.
- Use `import.meta.env.VITE_API_URL` para apuntar a otra API (por defecto `/api`).

### Agregar una página

1. Cree el componente en `src/pages/<rol>/`.
2. Regístrelo en `App.jsx` dentro del layout y con `RequireRole`.
3. Agregue el enlace en `NAV` (`components/layout.jsx`) si debe aparecer en el menú.
4. Consuma datos con `useApi` y muestre estados de carga/error/vacío.

---

## 11. Pruebas

- Backend: Jest + Supertest. Las pruebas de matching no requieren base de datos. Las de restricciones
  SQL se ejecutan con `RUN_DB_TESTS=1` y PostgreSQL disponible.
- Frontend: Vitest + Testing Library (jsdom).
- Carga: `loadtest/seed-1000.js` genera datos y `loadtest/k6.js` ejecuta el escenario k6. Para evitar
  el rate limit global durante la prueba, arranque la API con `RATE_LIMIT_MAX` alto, por ejemplo
  `RATE_LIMIT_MAX=100000`.

Antes de abrir un PR:

```bash
cd backend && npm run lint && npm test
cd ../frontend && npm run lint && npm test && npm run build
```

---

## 12. Despliegue

- Desarrollo: `docker compose up -d --build` + `docker compose exec api node ../db/run.js`.
- Producción: `docker compose -f docker-compose.prod.yml up -d --build`, con `.env` de secretos
  reales, proxy TLS delante del servicio `web` y migraciones ejecutadas una vez.
- Alternativa gestionada: PostgreSQL (Neon/RDS), Redis (Upstash), MongoDB (Atlas), API en Render/
  Railway/Fly.io y frontend estático en Vercel/Netlify con `VITE_API_URL`.
- No suba `.env` ni secretos al repositorio.

---

## 13. Checklist para nuevos desarrolladores

- [ ] Leer `AGENTS.md` y este manual.
- [ ] Copiar `.env.example` → `.env` y levantar la infraestructura.
- [ ] Ejecutar migraciones y seeds; probar el login demo.
- [ ] Revisar `constants.js`, `middleware/errors.js` y el módulo `matching`.
- [ ] Respetar capas, zod, español y Conventional Commits.
- [ ] Agregar pruebas y actualizar `docs/openapi.yaml` al cambiar la API.
