import { z } from 'zod';

const emailUptc = z
  .string()
  .email('Correo inválido')
  .refine((v) => v.endsWith('@uptc.edu.co'), 'Debe ser un correo @uptc.edu.co');

export const registerSchema = z.object({
  nombre: z.string().min(2).max(120),
  email: emailUptc,
  contrasena: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres').max(100),
  rol: z.enum(['ESTUDIANTE', 'DOCENTE']),
  codigoEstudiantil: z.string().max(20).optional(),
  programa: z.string().max(100).optional(),
  semestre: z.coerce.number().int().min(1).max(12).optional(),
  departamento: z.string().max(100).optional(),
  areaInvestigacion: z.string().max(120).optional(),
  consentimiento: z.literal(true, {
    errorMap: () => ({ message: 'Debes aceptar el tratamiento de datos personales' })
  })
});

export const loginSchema = z.object({
  identificador: z.string().min(3),
  contrasena: z.string().min(1),
  recordarme: z.boolean().optional()
});

export const forgotSchema = z.object({ email: z.string().email('Correo inválido') });

export const resetSchema = z.object({
  token: z.string().min(10),
  contrasena: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres').max(100)
});
