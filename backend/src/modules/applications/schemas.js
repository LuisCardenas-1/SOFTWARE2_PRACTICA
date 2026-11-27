import { z } from 'zod';

export const applySchema = z.object({
  idProyecto: z.coerce.number().int().positive()
});

export const updateEstadoSchema = z.object({
  estado: z.enum(['ACEPTADA', 'RECHAZADA', 'EN_REVISION'])
});

export const idParam = z.object({ id: z.coerce.number().int().positive() });
