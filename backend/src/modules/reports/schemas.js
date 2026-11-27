import { z } from 'zod';

export const daysQuery = z.object({
  days: z.coerce.number().int().min(1).max(90).default(7)
});

export const recentQuery = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20)
});
