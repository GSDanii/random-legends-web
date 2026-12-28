import type { Session } from '#/shared/domain/session';
import type { Json } from '#/shared/infra/http/json';

export const SESSION_KEY = 'random-legends.session';

function parseSession(text: string): Session | null {
  try {
    const value = JSON.parse(text) as Json; // JSON.parse returns any.
    if (typeof value !== 'object' || value === null || !('id' in value)) return null;
    const { id, accessToken, refreshToken } = value;
    return typeof id === 'string' &&
      typeof accessToken === 'string' &&
      typeof refreshToken === 'string'
      ? { id, accessToken, refreshToken }
      : null;
  } catch {
    return null;
  }
}

// Undefined when the browser blocks localStorage: the session then lives in memory only.
export function readStoredSession(): Session | null | undefined {
  try {
    const text = window.localStorage.getItem(SESSION_KEY);
    return text === null ? null : parseSession(text);
  } catch {
    return undefined;
  }
}

export function writeStoredSession(session: Session | null): void {
  try {
    if (session) window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else window.localStorage.removeItem(SESSION_KEY);
  } catch {
    return;
  }
}
