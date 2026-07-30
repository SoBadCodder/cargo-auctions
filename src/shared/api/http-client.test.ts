import { describe, expect, it } from 'vitest';

import { ApiError } from './http-client';

describe('ApiError', () => {
  it('captures status, message and raw body', () => {
    const error = new ApiError({ status: 422, message: 'invalid', body: { field: 'price' } });

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('ApiError');
    expect(error.status).toBe(422);
    expect(error.message).toBe('invalid');
    expect(error.body).toEqual({ field: 'price' });
  });
});
