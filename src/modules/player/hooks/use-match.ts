import { useQuery } from '@tanstack/react-query';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { matchKey } from '#/modules/player/hooks/query-keys';
import { useRecheckAccount } from '#/modules/player/hooks/use-recheck-account';
import { getMatch } from '#/modules/player/infra/player-repository';
import { useSessionId } from '#/shared/hooks/use-session-id';

export function useMatch(account: RiotAccount, matchId: string) {
  const sessionId = useSessionId();
  const recheck = useRecheckAccount(account);
  const { data, error, refetch } = useQuery({
    queryKey: matchKey(sessionId, account, matchId),
    queryFn: async ({ signal }) => await getMatch(matchId, signal),
    // A finished match never changes.
    staleTime: Infinity,
  });

  const retry = async (): Promise<void> => {
    if (await recheck()) await refetch();
  };

  return {
    match: data,
    error,
    retry: (): void => {
      void retry();
    },
  };
}
