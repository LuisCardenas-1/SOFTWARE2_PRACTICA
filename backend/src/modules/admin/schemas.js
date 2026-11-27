import { z } from 'zod';
import { ROLES_LIST, ESTADOS_USUARIO, ESTADOS_PROYECTO } from '../../config/constants.js';

const emailUptc = z
  .string()
  .email('Correo inválido')
  .refine((v) => v.endsWith('@uptc.edu.co'), 'Debe ser un correo @uptc.edu.co');

export const userCreateSchema = z.object({
  nombre: z.string().min(2).max(120),
  email: emailUptc,
  contrasena: z.string().min(8).max(100).optional(),
  rol: z.enum(ROLES_LIST),
  codigoEstudiantil: z.string().max(20).optional(),
  programa: z.string().max(100).optional(),
  semestre: z.coerce.number().int().min(1).max(12).optional(),
  departamento: z.string().max(100).optional(),
  areaInvestigacion: z.string().max(120).optional()
});

export const userUpdateSchema = z
  .object({
    nombre: z.string().min(2).max(120).optional(),
    rol: z.enum(ROLES_LIST).optional(),
    estado: z.enum(ESTADOS_USUARIO).optional(),
    programa: z.string().max(100).optional(),
    semestre: z.coerce.number().int().min(1).max(12).optional(),
    departamento: z.string().max(100).optional(),
    areaInvestigacion: z.string().max(120).optional()
  })
  .refine((obj) => Object.keys(obj).length > 0, 'Debe enviar al menos un campo');

export const resetPasswordSchema = z.object({
  contrasena: z.string().min(8).max(100).optional()
});

export const catalogCreateSchema = z.object({
  nombre: z.string().min(2).max(80),
  categoria: z.string().min(2).max(50),
  descripcion: z.string().max(500).optional()
});

export const catalogUpdateSchema = z
  .object({
    nombre: z.string().min(2).max(80).optional(),
    categoria: z.string().min(2).max(50).optional(),
    descripcion: z.string().max(500).optional(),
    estado: z.enum(['ACTIVA', 'INACTIVA']).optional()
  })
  .refine((obj) => Object.keys(obj).length > 0, 'Debe enviar al menos un campo');

export const usersQuery = z.object({
  q: z.string().trim().max(80).optional(),
  rol: z.enum(ROLES_LIST).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20)
});

export const catalogQuery = z.object({
  q: z.string().trim().max(80).optional()
});

export const projectsQuery = z.object({
  q: z.string().trim().max(80).optional(),
  estado: z.enum(ESTADOS_PROYECTO).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20)
});

export const idParam = z.object({ id: z.coerce.number().int().positive() });
