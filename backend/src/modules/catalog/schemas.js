import { z } from 'zod';

export const catalogQuery = z.object({
  q: z.string().trim().max(80).optional()
});
