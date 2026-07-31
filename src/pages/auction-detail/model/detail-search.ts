import { z } from 'zod';

export const detailSearchSchema = z.object({
  tab: z.enum(['info', 'bets']).optional().catch(undefined),
  bet: z.boolean().optional().catch(undefined),
});

export type DetailSearch = z.infer<typeof detailSearchSchema>;
