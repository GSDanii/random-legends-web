import { skipToken, useQuery } from '@tanstack/react-query';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { participantKey } from '#/modules/player/hooks/query-keys';
import { useRecheckAccount } from '#/modules/player/hooks/use-recheck-account';
import { getParticipant } from '#/modules/player/infra/player-repository';
import { useSessionId } from '#/shared/hooks/use-session-id';

// A null number is one that no match has, so the API is not asked.
export function useParticipant(account: RiotAccount, matchId: string, number: number | null) {
  const sessionId = useSessionId();
  const recheck = useRecheckAccount(account);
  const { data, error, refetch } = useQuery({
    queryKey: participantKey(sessionId, account, matchId, number),
    queryFn:
      number === null
        ? skipToken
        : async ({ signal }) => await getParticipant(matchId, number, signal),
  });

  const retry = async (): Promise<void> => {
    if (await recheck()) await refetch();
  };

  return {
    participant: data,
    error,
    retry: (): void => {
      void retry();
    },
  };
}
