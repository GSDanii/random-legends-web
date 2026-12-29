import { createStore } from 'zustand/vanilla';
import { persist } from 'zustand/middleware';
import type { Session, SessionTokens } from '#/shared/domain/session';
import { readStoredSession, SESSION_KEY, writeStoredSession } from './session-storage';

interface SessionState {
  readonly session: Session | null;
}

export const sessionStore = createStore<SessionState>()(
  persist((): SessionState => ({ session: null }), {
    name: SESSION_KEY,
    storage: {
      getItem: () => {
        const session = readStoredSession();
        return session === undefined ? null : { state: { session } };
      },
      setItem: (_name, { state }) => {
        writeStoredSession(state.session);
      },
      removeItem: () => {
        writeStoredSession(null);
      },
    },
  }),
);

// Another tab may have renewed, replaced or closed the session. The storage is synchronous, and so is this.
export function readLatestSession(): Session | null {
  void sessionStore.persist.rehydrate();
  return sessionStore.getState().session;
}

export function startSession({ accessToken, refreshToken }: SessionTokens): void {
  const id = crypto.getRandomValues(new Uint32Array(4)).join('-');
  sessionStore.setState({ session: { id, accessToken, refreshToken } });
}

export function replaceTokens(session: Session, tokens: SessionTokens): Session {
  const renewed: Session = {
    id: session.id,
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
  sessionStore.setState({ session: renewed });
  return renewed;
}

// Only closes the given session: a newer one, maybe of another user, stays.
export function endSession(id: string): void {
  if (readLatestSession()?.id === id) sessionStore.setState({ session: null });
}

export function followOtherTabs(): () => void {
  const follow = ({ key }: StorageEvent) => {
    if (key === SESSION_KEY || key === null) readLatestSession();
  };
  window.addEventListener('storage', follow);
  return () => {
    window.removeEventListener('storage', follow);
  };
}
