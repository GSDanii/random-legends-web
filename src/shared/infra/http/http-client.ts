import axios, { isAxiosError, isCancel, type InternalAxiosRequestConfig } from 'axios';
import { ApiError } from '#/shared/domain/api-error';
import type { Session } from '#/shared/domain/session';
import { endSession, sessionStore } from '#/shared/infra/session/session-store';
import { CLIENT_DEFAULTS } from './anonymous-client';
import { renewSession } from './renew-session';
import { toApiError } from './to-api-error';

declare module 'axios' {
  interface AxiosRequestConfig {
    session?: Session;
    isRepeat?: boolean;
  }
}

export const httpClient = axios.create(CLIENT_DEFAULTS);

httpClient.interceptors.request.use((config) => {
  // A repeated request brings its session, so it never goes out in the name of another user.
  const session = config.session ?? sessionStore.getState().session;
  if (!session) return config;
  config.session = session;
  config.headers.set('Authorization', `Bearer ${session.accessToken}`);
  return config;
});

async function repeat(config: InternalAxiosRequestConfig, rejected: Session) {
  const session = await renewSession(rejected);
  if (session.id !== rejected.id) throw new ApiError('unauthenticated', 401);
  return await httpClient.request({ ...config, session, isRepeat: true });
}

httpClient.interceptors.response.use(undefined, async (error: Error) => {
  // A cancelled request is not a failure: whoever aborted it expects axios' own error.
  if (isCancel(error)) throw error;

  const failure = toApiError(error);
  const config = isAxiosError(error) ? error.config : undefined;
  if (failure.code !== 'unauthenticated' || !config?.session) throw failure;
  if (config.isRepeat) {
    endSession(config.session.id);
    throw failure;
  }
  return await repeat(config, config.session);
});
