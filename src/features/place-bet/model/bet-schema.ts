import { z } from 'zod';

import { validateBetPrice, type BetPriceConstraints } from '@/shared/lib/validate-bet-price';

export const createBetSchema = (constraints: BetPriceConstraints) =>
  z.object({
    price: z.coerce.number().superRefine((value, ctx) => {
      const error = validateBetPrice(value, constraints);
      if (error) {
        ctx.addIssue({ code: 'custom', message: error.message });
      }
    }),
  });

export type BetSchema = ReturnType<typeof createBetSchema>;

export interface BetFormValues {
  price: number;
}
