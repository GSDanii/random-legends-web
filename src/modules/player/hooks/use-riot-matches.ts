import type { MatchType } from '#/modules/player/domain/match';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { matchesKey } from '#/modules/player/hooks/query-keys';
import { useMatchFeed } from '#/modules/player/hooks/use-match-feed';
import { getMatches } from '#/modules/player/infra/player-repository';
import { useSessionId } from '#/shared/hooks/use-session-id';

export function useRiotMatches(account: RiotAccount, type: MatchType) {
  const sessionId = useSessionId();

  return useMatchFeed(
    account,
    matchesKey(sessionId, account, type),
    async (page, signal) => await getMatches(type, page, signal),
  );
}
