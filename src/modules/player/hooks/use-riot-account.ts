import { skipToken, useQuery } from '@tanstack/react-query';
import { accountKey } from '#/modules/player/hooks/query-keys';
import { getRiotAccount } from '#/modules/player/infra/player-repository';
import { useSessionId } from '#/shared/hooks/use-session-id';

export function useRiotAccount() {
  const sessionId = useSessionId();

  return useQuery({
    queryKey: accountKey(sessionId),
    queryFn: sessionId === null ? skipToken : async ({ signal }) => await getRiotAccount(signal),
    // Coming back to the tab notices an account changed in another one.
    staleTime: 0,
  });
}
