import { useMutation } from '@tanstack/react-query';
import type { Credentials } from '#/modules/auth/domain/forms';
import { login } from '#/modules/auth/infra/auth-repository';
import { startSession } from '#/shared/infra/session/session-store';

// Returns nothing: the tokens must not stay in the mutation cache.
async function openSession(credentials: Credentials): Promise<void> {
  startSession(await login(credentials));
}

export function useLogin() {
  // The variables hold the password, so the mutation is dropped as soon as it ends.
  const { mutate, reset, isPending } = useMutation({
    mutationFn: openSession,
    gcTime: 0,
    networkMode: 'always',
  });

  const signIn = (credentials: Credentials, onError: (error: Error) => void): void => {
    mutate(credentials, { onError, onSettled: reset });
  };

  return { signIn, isPending };
}
