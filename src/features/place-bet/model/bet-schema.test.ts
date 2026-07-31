import { describe, expect, it } from 'vitest';

import { createBetSchema } from './bet-schema';

const constraints = { minPrice: 100000, maxPrice: 130000, bidStep: 500 };

describe('createBetSchema', () => {
  it('accepts a valid price', () => {
    const result = createBetSchema(constraints).safeParse({ price: 120000 });
    expect(result.success).toBe(true);
  });

  it('rejects non-positive price', () => {
    expect(createBetSchema(constraints).safeParse({ price: 0 }).success).toBe(false);
  });

  it('rejects price below min', () => {
    const result = createBetSchema(constraints).safeParse({ price: 90000 });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toContain('ниже');
  });

  it('rejects price above max', () => {
    const result = createBetSchema(constraints).safeParse({ price: 140000 });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toContain('выше');
  });

  it('rejects price not multiple of step', () => {
    const result = createBetSchema(constraints).safeParse({ price: 120300 });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toContain('кратна');
  });

  it('coerces numeric strings', () => {
    expect(createBetSchema(constraints).safeParse({ price: '120000' }).success).toBe(true);
  });

  it('does not enforce bounds when constraints are absent', () => {
    const schema = createBetSchema({ minPrice: null, maxPrice: null, bidStep: null });
    expect(schema.safeParse({ price: 12345 }).success).toBe(true);
  });
});
