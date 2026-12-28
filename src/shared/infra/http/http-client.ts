import axios, { isCancel } from 'axios';
import { toApiError } from './to-api-error';

export const httpClient = axios.create({
  baseURL: '/api/v1',
  timeout: 15_000,
});

httpClient.interceptors.response.use(undefined, (error: Error) => {
  // A cancelled request is not a failure: whoever aborted it expects axios' own error.
  throw isCancel(error) ? error : toApiError(error);
});
