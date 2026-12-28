import { isAxiosError, type AxiosResponse } from 'axios';
import { ApiError, type ApiErrorField } from '#/shared/domain/api-error';
import { isApiErrorCode } from '#/shared/domain/api-error-code';
import type { Json, JsonObject } from './json';

const isObject = (value: Json | undefined): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function fieldsOf(errors: Json | undefined): ApiErrorField[] {
  if (!Array.isArray(errors)) return [];
  return errors.flatMap((error: Json) => {
    if (!isObject(error)) return [];
    const { path, message } = error;
    return typeof path === 'string' && typeof message === 'string' ? [{ path, message }] : [];
  });
}

function retryAfterOf({ headers }: AxiosResponse<Json>): number | null {
  const value = String(headers['retry-after']);
  return /^\d+$/.test(value) ? Number(value) : null;
}

function fromResponse(response: AxiosResponse<Json>): ApiError {
  const { data, status } = response;
  const retryAfter = retryAfterOf(response);

  if (!isObject(data) || typeof data.code !== 'string' || typeof data.status !== 'number') {
    return new ApiError('unexpected', status, [], retryAfter);
  }

  const code = isApiErrorCode(data.code) ? data.code : 'unexpected';
  return new ApiError(code, status, fieldsOf(data.errors), retryAfter);
}

export function toApiError(error: Error): ApiError {
  if (!isAxiosError<Json>(error)) return new ApiError('unexpected', null);
  if (error.response) return fromResponse(error.response);

  const timedOut = error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT';
  return new ApiError(timedOut ? 'timeout' : 'network_error', null);
}
