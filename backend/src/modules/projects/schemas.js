import { z } from 'zod';
import { ESTADOS_PROYECTO, MAX_REQUISITOS, PESOS_LIST } from '../../config/constants.js';

const requisitoItem = z.object({
  idCompetencia: z.coerce.number().int().positive(),
  peso: z.enum(PESOS_LIST)
});

const base = {
  titulo: z.string().min(3).max(160),
  descripcion: z.string().min(10),
  area: z.string().min(2).max(100),
  duracionSemanas: z.coerce.number().int().positive().max(200).optional(),
  cupos: z.coerce.number().int().min(1).max(50),
  estado: z.enum(ESTADOS_PROYECTO).optional(),
  requisitos: z.array(requisitoItem).min(1).max(MAX_REQUISITOS)
};

export const createProjectSchema = z.object(base);

export const updateProjectSchema = z
  .object({
    titulo: base.titulo.optional(),
    descripcion: base.descripcion.optional(),
    area: base.area.optional(),
    duracionSemanas: base.duracionSemanas,
    cupos: base.cupos.optional(),
    estado: base.estado,
    requisitos: z.array(requisitoItem).max(MAX_REQUISITOS).optional()
  })
  .refine((obj) => Object.keys(obj).length > 0, 'Debe enviar al menos un campo');

export const listQuery = z.object({
  area: z.string().trim().max(100).optional(),
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20)
});

export const idParam = z.object({ id: z.coerce.number().int().positive() });
