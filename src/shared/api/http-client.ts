import { env } from '@/shared/config/env';

export interface ApiErrorPayload {
  status: number;
  message: string;
  body: unknown;
}

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor({ status, message, body }: ApiErrorPayload) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
}

async function request<TResponse>(path: string, options: RequestOptions = {}): Promise<TResponse> {
  const { body, headers, ...rest } = options;

  const init: RequestInit = {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  };
  if (body !== undefined) {
    init.body = JSON.stringify(body);
  }

  const response = await fetch(`${env.apiBaseUrl}${path}`, init);

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const payload: unknown = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    throw new ApiError({
      status: response.status,
      message: `Request to ${path} failed with status ${response.status}`,
      body: payload,
    });
  }

  return payload as TResponse;
}

export const httpClient = {
  get: <TResponse>(path: string, options?: RequestOptions) =>
    request<TResponse>(path, { ...options, method: 'GET' }),
  post: <TResponse>(path: string, body?: unknown, options?: RequestOptions) =>
    request<TResponse>(path, { ...options, method: 'POST', body }),
};
