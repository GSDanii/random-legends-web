import { hashKey, useQueryClient } from '@tanstack/react-query';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { accountKey, identityOf } from '#/modules/player/hooks/query-keys';
import { useSessionId } from '#/shared/hooks/use-session-id';

// A failure may mean that the account changed elsewhere. True when it is still the same one.
export function useRecheckAccount(account: RiotAccount) {
  const queryClient = useQueryClient();
  const sessionId = useSessionId();

  return async (): Promise<boolean> => {
    const queryKey = accountKey(sessionId);
    await queryClient.refetchQueries({ queryKey, exact: true });
    const current = queryClient.getQueryData<RiotAccount | null>(queryKey);
    if (!current) return false;
    return hashKey([identityOf(current)]) === hashKey([identityOf(account)]);
  };
}
