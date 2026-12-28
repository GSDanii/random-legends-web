import { useStore } from 'zustand';
import { sessionStore } from '#/shared/infra/session/session-store';

// Null without a session. The tokens never reach the components.
export const useSessionId = (): string | null =>
  useStore(sessionStore, ({ session }) => session?.id ?? null);
