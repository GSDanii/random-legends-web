import axios, { isCancel } from 'axios';
import { toApiError } from './to-api-error';

export const CLIENT_DEFAULTS = {
  baseURL: '/api/v1',
  timeout: 15_000,
};

// Never sends the session nor renews it: for login, registration and the renewal itself.
export const anonymousClient = axios.create(CLIENT_DEFAULTS);

anonymousClient.interceptors.response.use(undefined, (error: Error) => {
  // A cancelled request is not a failure: whoever aborted it expects axios' own error.
  throw isCancel(error) ? error : toApiError(error);
});
