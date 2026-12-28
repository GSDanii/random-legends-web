import type { MatchType } from '#/modules/player/domain/match';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { participantMatchesKey } from '#/modules/player/hooks/query-keys';
import { useMatchFeed } from '#/modules/player/hooks/use-match-feed';
import { getParticipantMatches } from '#/modules/player/infra/player-repository';
import { useSessionId } from '#/shared/hooks/use-session-id';

export function useParticipantMatches(
  account: RiotAccount,
  matchId: string,
  number: number,
  type: MatchType,
) {
  const sessionId = useSessionId();

  return useMatchFeed(
    account,
    participantMatchesKey(sessionId, account, matchId, number, type),
    async (page, signal) => await getParticipantMatches(matchId, number, type, page, signal),
  );
}
