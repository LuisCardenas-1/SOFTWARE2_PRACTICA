import { z } from 'zod';

export const listQuery = z.object({
  unread: z.enum(['true', 'false']).optional()
});

export const idParam = z.object({ id: z.coerce.number().int().positive() });
