# AGENTS.md — Reglas permanentes de SPAMS

> Sistema de Emparejamiento Automático para Semilleros — Escuela de Ingeniería de Sistemas, UPTC Seccional Sogamoso.
> Autor: Luis Carlos Cardenas Gil. Idioma de la interfaz y los mensajes: español (Colombia).

## Qué se construye
Aplicación web para conectar estudiantes con proyectos de semilleros mediante un algoritmo de matching por competencias. Roles: **ESTUDIANTE, DOCENTE, COORDINADOR, ADMINISTRADOR**.

## Stack
| Capa | Tecnología |
|---|---|
| Lenguaje | JavaScript (ES modules), Node.js 20 LTS. No TypeScript. |
| Backend | Express 4, zod, jsonwebtoken, bcryptjs, helmet, cors, express-rate-limit, pino, pg, ioredis, bullmq, mongoose, nodemailer, prom-client, swagger-ui-express, yaml |
| Frontend | React 18 + Vite, React Router 6, CSS con variables, `@fontsource/*` |
| Datos | PostgreSQL 15 (transaccional), Redis 7 (caché/sesiones/colas), MongoDB 6 (auditoría) |
| Infra | Docker Compose; NGINX sirve el frontend; Mailpit en desarrollo; Prometheus + Grafana perfil `monitoring` |
| Pruebas | Jest + Supertest (backend), Vitest + Testing Library (frontend), k6, ESLint + Prettier |

## Reglas de arquitectura
1. Capas: ruta → controlador → servicio → repositorio. Controladores sin SQL; servicios sin Express.
2. Matching aislado y puro en `backend/src/modules/matching` (sin Express ni pg).
3. Constantes en `config/constants.js`; nada de números mágicos.
4. Errores uniformes: `{ "error": { "code", "message", "details" } }` en español.
5. Seguridad: bcryptjs cost 10, JWT con `jti` + sesión en Redis revocable, helmet, CORS por env, rate limit en `/api/auth/*`, zod en toda entrada, autorización por rol y por recurso. Registro solo con `@uptc.edu.co`.
6. Auditoría: postulaciones, cambios de estado, matching y cambios de rol se registran en MongoDB.
7. Asincronía: recálculo de matching y correos por cola (BullMQ), con degradación en línea si no hay Redis.
8. Ley 1581/2012: consentimiento obligatorio y `consentimiento_datos_at`.
9. Sin secretos en el repositorio; todo por `.env` y `.env.example` actualizado.

## Convenciones
- camelCase (JS), PascalCase (componentes), snake_case (SQL). Sin comentarios que expliquen el "qué".
- Conventional Commits. ESLint `complexity` ≤ 10. Prettier obligatorio.
- Idioma de UI y mensajes: español.
