import { z } from 'zod';
import { NIVELES_VALIDOS } from '../../config/constants.js';

const competenciaItem = z.object({
  idCompetencia: z.coerce.number().int().positive(),
  nivel: z.coerce.number().int().refine((v) => NIVELES_VALIDOS.includes(v), 'Nivel inválido')
});

export const updateProfileSchema = z
  .object({
    nombre: z.string().min(2).max(120).optional(),
    programa: z.string().max(100).optional(),
    semestre: z.coerce.number().int().min(1).max(12).optional(),
    competencias: z.array(competenciaItem).max(50).optional(),
    intereses: z.array(z.coerce.number().int().positive()).optional()
  })
  .refine((obj) => Object.keys(obj).length > 0, 'Debe enviar al menos un campo');
