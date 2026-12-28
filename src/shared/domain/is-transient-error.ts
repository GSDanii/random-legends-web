import { ApiError } from '#/shared/domain/api-error';

export const isTransientError = (error: Error): boolean =>
  error instanceof ApiError &&
  (error.code === 'network_error' ||
    error.code === 'timeout' ||
    (error.status !== null && error.status >= 500));
