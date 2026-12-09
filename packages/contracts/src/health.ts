import { z } from 'zod';

/** Response of GET /readyz, used by uptime checks (architecture/08 §6). */
export const healthSchema = z.object({
  status: z.enum(['ok', 'degraded']),
  version: z.string().min(1),
});

export type Health = z.infer<typeof healthSchema>;
