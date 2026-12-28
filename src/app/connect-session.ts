import type { QueryClient } from '@tanstack/react-query';
import { PRIVATE_KEY } from '#/shared/domain/private-key';
import { followOtherTabs, sessionStore } from '#/shared/infra/session/session-store';

// Private data goes away with its session, whoever closes it: the user, the API or another tab.
export function connectSession(queryClient: QueryClient): () => void {
  const unfollow = followOtherTabs();
  const unsubscribe = sessionStore.subscribe(({ session }, previous) => {
    if (session?.id !== previous.session?.id)
      queryClient.removeQueries({ queryKey: [PRIVATE_KEY] });
  });

  return () => {
    unfollow();
    unsubscribe();
  };
}
