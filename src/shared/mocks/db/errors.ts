import type { ApiErrorDto, ValidationErrorDto } from '@/shared/api/contracts';

export class MockHttpError extends Error {
  readonly status: number;
  readonly body: ApiErrorDto | ValidationErrorDto;

  constructor(status: number, body: ApiErrorDto | ValidationErrorDto) {
    super(body.message);
    this.name = 'MockHttpError';
    this.status = status;
    this.body = body;
  }
}

export function notFound(message = 'Аукцион не найден'): MockHttpError {
  return new MockHttpError(404, { code: 'not_found', message });
}

export function forbidden(message = 'Ставки по аукциону недоступны'): MockHttpError {
  return new MockHttpError(403, { code: 'forbidden', message });
}

export function validationError(errors: ValidationErrorDto['errors']): MockHttpError {
  return new MockHttpError(422, {
    code: 'validation_error',
    message: 'Ошибка валидации',
    errors,
  });
}
