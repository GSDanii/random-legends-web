import { useQuery } from '@tanstack/react-query';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { leagueKey } from '#/modules/player/hooks/query-keys';
import { useRecheckAccount } from '#/modules/player/hooks/use-recheck-account';
import { getLeague } from '#/modules/player/infra/player-repository';
import { useSessionId } from '#/shared/hooks/use-session-id';

export function useRiotLeague(account: RiotAccount) {
  const sessionId = useSessionId();
  const recheck = useRecheckAccount(account);
  const { data, error, refetch } = useQuery({
    queryKey: leagueKey(sessionId, account),
    queryFn: async ({ signal }) => await getLeague(signal),
  });

  const retry = async (): Promise<void> => {
    if (await recheck()) await refetch();
  };

  return {
    entries: data,
    error,
    retry: (): void => {
      void retry();
    },
  };
}
