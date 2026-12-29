import type { MatchType } from '#/modules/player/domain/match';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { PRIVATE_KEY } from '#/shared/domain/private-key';

export const riotKey = (sessionId: string | null) => [PRIVATE_KEY, sessionId, 'riot'] as const;

export const accountKey = (sessionId: string | null) => [...riotKey(sessionId), 'account'] as const;

// Part of the key, so that a new account never shows what was read for another one.
export const identityOf = ({ platform, gameName, tagLine, linkedAt }: RiotAccount) =>
  ({ platform, gameName, tagLine, linkedAt: linkedAt.toISOString() }) as const;

export const leaguesKey = (sessionId: string | null) => [...riotKey(sessionId), 'league'] as const;

export const allMatchesKey = (sessionId: string | null) =>
  [...riotKey(sessionId), 'matches'] as const;

export const leagueKey = (sessionId: string | null, account: RiotAccount) =>
  [...leaguesKey(sessionId), identityOf(account)] as const;

export const matchesKey = (sessionId: string | null, account: RiotAccount, type: MatchType) =>
  [...allMatchesKey(sessionId), identityOf(account), type] as const;

export const allMatchDetailsKey = (sessionId: string | null) =>
  [...riotKey(sessionId), 'match'] as const;

export const matchKey = (sessionId: string | null, account: RiotAccount, matchId: string) =>
  [...allMatchDetailsKey(sessionId), identityOf(account), matchId] as const;

export const participantKey = (
  sessionId: string | null,
  account: RiotAccount,
  matchId: string,
  number: number | null,
) => [...matchKey(sessionId, account, matchId), 'participants', number] as const;

export const participantMatchesKey = (
  sessionId: string | null,
  account: RiotAccount,
  matchId: string,
  number: number,
  type: MatchType,
) => [...participantKey(sessionId, account, matchId, number), 'matches', type] as const;
