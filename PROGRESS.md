# PROGRESS — SPAMS

Bitácora de ejecución del plan. Se actualiza al cerrar cada fase.

## Estado final (implementación completa)

- [x] Scaffold raíz, Dockerfiles, compose, env, monitoring, AGENTS.md.
- [x] DB: migraciones, seeds, `db/run.js` idempotente.
- [x] Backend: módulos completos, adapters con degradación, middlewares, validación, métricas, OpenAPI.
- [x] Matching: motor puro, estrategia, ranking, tests MT-01…06.
- [x] Frontend: router por rol (`App.jsx`), páginas auth/student/teacher/admin/notificaciones, UI, context, api.
- [x] Docs: README (local + nube), MANUAL_PROGRAMADOR, OpenAPI.
- [x] Loadtest: seed-1000 y k6. CI con backend/frontend.
- [x] Validaciones: backend lint OK, backend tests OK (18 passed / 6 skipped sin DB), frontend lint OK, frontend tests OK (3 passed), frontend build OK.
- [x] Arranque de API verificado: escucha en :4000, `/api/docs` 200, `/api/health` responde 503 con Postgres abajo (esperado).
- [x] Hardening añadido: cola BullMQ solo si Redis está disponible; `redisUp` con timeout para no colgar `/api/health`.

## Fases

### Fase 0 — Cimientos
- [x] Estructura del repositorio, AGENTS.md, .env.example, docker-compose, Dockerfiles, NGINX.
- [x] Migraciones + seeds + `db/run.js` idempotente.
- [x] Backend Express con `/api/health`, logger pino, errores uniformes, validación de entorno.
- [x] Frontend Vite + React con design tokens, componentes base y router.
- [x] ESLint/Prettier, Jest/Vitest y CI.

### Fase 1 — Autenticación y perfiles
- [x] auth (register/login/logout/forgot/reset), sesión Redis con jti, rate limit, dominio @uptc.edu.co.
- [x] Middlewares auth/roles, catálogo, perfiles, `% perfil`, `/me/summary`.
- [x] Frontend: AuthContext, RequireRole, Login, Registro, Recuperar, Dashboard y Perfil.

### Fase 2 — Proyectos y catálogo
- [x] CRUD de proyectos con requisitos/pesos y validación de dueño.
- [x] Admin: usuarios y catálogo.
- [x] Frontend docente (proyectos, formulario, candidatos) y admin (listados).

### Fase 3 — Matching
- [x] Algoritmo puro (Strategy `SimilitudPonderada`) + tests MT-01…06.
- [x] MatchingService con UPSERT, recálculo y caché Redis.
- [x] Endpoints `/matches/*`, recomendaciones en dashboard y candidatos docentes.
- [x] `loadtest/seed-1000.js` y `loadtest/k6.js`.

### Fase 4 — Postulaciones, notificaciones y auditoría
- [x] Postulaciones con control de duplicados, cupos y cierre automático.
- [x] Notificaciones internas + correo (Mailpit en desarrollo) y campana.
- [x] Auditoría en MongoDB y `/audit/live`.

### Fase 5 — Reportes y panel
- [x] `/reports/metrics`, `/reports/matchings`, `/reports/recent` con SQL directo.
- [x] Dashboard administrativo, gráfico SVG, actividad en vivo (polling), exportación CSV.
- [x] prom-client en `/api/metrics`, Grafana provisionado.

### Fase 6 — Calidad y entrega
- [x] Tests de restricciones de BD, suite Jest y suite Vitest.
- [x] README con ejecución local y despliegue en la nube; manual del programador; OpenAPI.
- [x] `docker-compose.prod.yml` y guía de producción.

## Decisiones
- Redis y MongoDB **degradan con elegancia** (caché/sesiones en memoria y auditoría en memoria) para que el sistema arranque aunque falten; en Docker están disponibles y se usan de verdad.
- La cola BullMQ usa Redis cuando está disponible; si no, ejecuta el trabajo en línea.
- `db/seeds/02_demo.js` es JS (no SQL) porque la contraseña demo se hashea con bcryptjs en tiempo de ejecución, como exige el plan.
