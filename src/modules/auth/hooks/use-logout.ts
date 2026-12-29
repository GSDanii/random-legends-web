import { useMutation } from '@tanstack/react-query';
import { logout } from '#/modules/auth/infra/auth-repository';
import { endSession, sessionStore } from '#/shared/infra/session/session-store';

const MAX_WAIT_MS = 3_000;

async function wait(ms: number): Promise<void> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function closeSession(): Promise<void> {
  const session = sessionStore.getState().session;
  if (!session) return;
  try {
    // Signing out may renew the tokens first, so the limit covers both requests.
    await Promise.race([logout(), wait(MAX_WAIT_MS)]);
  } finally {
    endSession(session.id);
  }
}

export function useLogout() {
  // Offline too: the mutation must run to close the local session.
  const { mutate, isPending } = useMutation({ mutationFn: closeSession, networkMode: 'always' });

  return {
    signOut: (): void => {
      mutate();
    },
    isPending,
  };
}
