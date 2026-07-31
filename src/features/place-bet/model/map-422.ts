import { z } from 'zod';

const validationErrorSchema = z.object({
  errors: z.array(z.object({ field: z.string(), message: z.string() })),
});

export interface FieldError {
  field: string;
  message: string;
}

export function map422ToFieldErrors(body: unknown): FieldError[] {
  const parsed = validationErrorSchema.safeParse(body);
  return parsed.success ? parsed.data.errors : [];
}
