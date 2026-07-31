import { z } from 'zod';

import { auctionStatuses, auctionTypes } from '@/shared/api/contracts';

export const PAGE_SIZE = 9;

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .optional()
  .catch(undefined);

export const auctionsSearchSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1),
  cargo_num: z.string().trim().min(1).optional().catch(undefined),
  status: z.enum(auctionStatuses).optional().catch(undefined),
  statuses: z.array(z.enum(auctionStatuses)).min(1).optional().catch(undefined),
  auc_type: z.enum(auctionTypes).optional().catch(undefined),
  load_city: z.string().trim().min(1).optional().catch(undefined),
  unload_city: z.string().trim().min(1).optional().catch(undefined),
  load_date_from: isoDate,
  load_date_to: isoDate,
  is_available: z.boolean().optional().catch(undefined),
  is_bidder: z.boolean().optional().catch(undefined),
  price_from: z.coerce.number().min(0).optional().catch(undefined),
  price_to: z.coerce.number().min(0).optional().catch(undefined),
});

export type AuctionsSearch = z.infer<typeof auctionsSearchSchema>;

export function parseAuctionsSearch(raw: Record<string, unknown>): AuctionsSearch {
  return auctionsSearchSchema.parse(raw);
}
