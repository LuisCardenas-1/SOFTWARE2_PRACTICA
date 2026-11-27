import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app.js';
import { env } from '../config/env.js';

const app = createApp();

function tokenConRol(rol) {
  return jwt.sign(
    { sub: '1', rol, email: 'prueba@uptc.edu.co', nombre: 'Prueba', jti: 'test-jti' },
    env.JWT_SECRET
  );
}

describe('Validación de autenticación y roles', () => {
  test('registro con correo que no es @uptc.edu.co devuelve 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      nombre: 'Prueba',
      email: 'prueba@gmail.com',
      contrasena: 'Secreta123',
      rol: 'ESTUDIANTE',
      consentimiento: true
    });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDACION');
  });

  test('registro sin consentimiento devuelve 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      nombre: 'Prueba',
      email: 'prueba@uptc.edu.co',
      contrasena: 'Secreta123',
      rol: 'ESTUDIANTE',
      consentimiento: false
    });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDACION');
  });

  test('login sin contraseña devuelve 400', async () => {
    const res = await request(app).post('/api/auth/login').send({ identificador: 'prueba@uptc.edu.co' });
    expect(res.status).toBe(400);
  });

  test('ruta protegida sin token devuelve 401', async () => {
    const res = await request(app).get('/api/me/summary');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('NO_AUTENTICADO');
  });

  test('un estudiante no puede acceder a /admin/users (403)', async () => {
    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${tokenConRol('ESTUDIANTE')}`);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('SIN_PERMISO');
  });
});
