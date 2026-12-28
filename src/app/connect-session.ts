import type { QueryClient } from '@tanstack/react-query';
import { discardBuildDraft } from '#/modules/community/infra/build-draft-store';
import { PRIVATE_KEY } from '#/shared/domain/private-key';
import { followOtherTabs, sessionStore } from '#/shared/infra/session/session-store';

// Private data goes away with its session, whoever closes it: the user, the API or another tab.
export function connectSession(queryClient: QueryClient): () => void {
  const unfollow = followOtherTabs();
  const unsubscribe = sessionStore.subscribe(({ session }, previous) => {
    if (session?.id === previous.session?.id) return;
    queryClient.removeQueries({ queryKey: [PRIVATE_KEY] });
    // A build waiting to be published belongs to whoever picked it. Signing in keeps it.
    if (previous.session) discardBuildDraft();
  });

  return () => {
    unfollow();
    unsubscribe();
  };
}
