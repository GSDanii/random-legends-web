import type { ApiErrorCode } from '#/shared/domain/api-error-code';

export interface ApiErrorField {
  readonly path: string;
  readonly message: string;
}

export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    readonly status: number | null,
    readonly fields: readonly ApiErrorField[] = [],
    readonly retryAfterSeconds: number | null = null,
  ) {
    super(code);
    this.name = 'ApiError';
  }
}
