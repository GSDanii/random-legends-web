import { useMutation } from '@tanstack/react-query';
import type { Registration } from '#/modules/auth/domain/forms';
import { login, register } from '#/modules/auth/infra/auth-repository';
import { startSession } from '#/shared/infra/session/session-store';

interface RegisterCallbacks {
  // The account exists, but signing in with it failed.
  readonly onSignInFailed: () => void;
  readonly onError: (error: Error) => void;
}

async function createAccount(registration: Registration): Promise<boolean> {
  await register(registration);
  try {
    startSession(await login(registration));
    return true;
  } catch {
    return false;
  }
}

export function useRegister() {
  // The variables hold the password, so the mutation is dropped as soon as it ends.
  const { mutate, reset, isPending } = useMutation({
    mutationFn: createAccount,
    gcTime: 0,
    networkMode: 'always',
  });

  const signUp = (
    registration: Registration,
    { onSignInFailed, onError }: RegisterCallbacks,
  ): void => {
    mutate(registration, {
      onSuccess: (signedIn) => {
        if (!signedIn) onSignInFailed();
      },
      onError,
      onSettled: reset,
    });
  };

  return { signUp, isPending };
}
