import { ApiError } from '#/shared/domain/api-error';
import type { ApiErrorCode } from '#/shared/domain/api-error-code';

export const errorCodeOf = (error: Error): ApiErrorCode =>
  error instanceof ApiError ? error.code : 'unexpected';
