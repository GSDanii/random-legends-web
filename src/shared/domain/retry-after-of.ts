import { ApiError } from '#/shared/domain/api-error';

export const retryAfterOf = (error: Error): number | null =>
  error instanceof ApiError ? error.retryAfterSeconds : null;
