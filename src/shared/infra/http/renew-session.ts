import { ApiError } from '#/shared/domain/api-error';
import type { Session, SessionTokens } from '#/shared/domain/session';
import { endSession, readLatestSession, replaceTokens } from '#/shared/infra/session/session-store';
import { anonymousClient } from './anonymous-client';

const LOCK = 'random-legends.renew-session';

let ongoing: Promise<Session> | null = null;

const isRejection = (error: ApiError): boolean => error.status === 400 || error.status === 401;

async function requestTokens(session: Session): Promise<SessionTokens> {
  try {
    const { refreshToken } = session;
    const { data } = await anonymousClient.post<SessionTokens>('/auth/refresh', { refreshToken });
    return data;
  } catch (error) {
    if (error instanceof ApiError && isRejection(error)) endSession(session.id);
    throw error;
  }
}

async function renew(rejected: Session): Promise<Session> {
  const current = readLatestSession();
  if (current?.id !== rejected.id) throw new ApiError('unauthenticated', 401);
  // Another tab, or an earlier request, has already renewed it.
  if (current.accessToken !== rejected.accessToken) return current;

  const tokens = await requestTokens(current);
  // Closed or replaced while waiting: the new tokens must not bring it back.
  if (readLatestSession()?.id !== current.id) throw new ApiError('unauthenticated', 401);
  return replaceTokens(current, tokens);
}

async function renewAlone(rejected: Session): Promise<Session> {
  try {
    // Browsers only offer locks over HTTPS and on localhost.
    if (!('locks' in navigator)) return await renew(rejected);
    return await navigator.locks.request(LOCK, async () => await renew(rejected));
  } finally {
    ongoing = null;
  }
}

// The API revokes the whole session if a refresh token is used twice, so there is one renewal at a time,
// in this tab and among all of them, and a failed one is never retried.
export async function renewSession(rejected: Session): Promise<Session> {
  ongoing ??= renewAlone(rejected);
  return await ongoing;
}
