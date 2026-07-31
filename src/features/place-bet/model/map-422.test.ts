import { describe, expect, it } from 'vitest';

import { map422ToFieldErrors } from './map-422';

describe('map422ToFieldErrors', () => {
  it('extracts field errors from a validation error body', () => {
    const body = {
      code: 'validation_error',
      message: 'Ошибка валидации',
      errors: [{ field: 'price', message: 'Цена должна быть больше 0', code: 'positive' }],
    };
    expect(map422ToFieldErrors(body)).toEqual([
      { field: 'price', message: 'Цена должна быть больше 0' },
    ]);
  });

  it('returns empty array for unexpected shapes', () => {
    expect(map422ToFieldErrors(null)).toEqual([]);
    expect(map422ToFieldErrors({ message: 'oops' })).toEqual([]);
    expect(map422ToFieldErrors('error')).toEqual([]);
  });
});
