import { ApiError } from '#/shared/domain/api-error';

// The API has already retried Riot and says when to come back.
export const isTransientError = (error: Error): boolean =>
  error instanceof ApiError &&
  error.code !== 'riot_unavailable' &&
  (error.code === 'network_error' ||
    error.code === 'timeout' ||
    (error.status !== null && error.status >= 500));
