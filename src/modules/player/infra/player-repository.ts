import type { LeagueEntry } from '#/modules/player/domain/league';
import type { Match, MatchType } from '#/modules/player/domain/match';
import type { MatchDetail, ParticipantProfile } from '#/modules/player/domain/match-detail';
import type { RiotAccount, RiotAccountInput } from '#/modules/player/domain/riot-account';
import { ApiError } from '#/shared/domain/api-error';
import { httpClient } from '#/shared/infra/http/http-client';
import type { LeagueDto, MatchDetailDto, MatchPageDto, RiotAccountDto } from './player.dto';

const RIOT_ACCOUNT = '/users/me/riot-account';
const MATCHES_PER_PAGE = 5;

// Null without a linked account, which is an answer and not a failure.
export async function getRiotAccount(signal: AbortSignal): Promise<RiotAccount | null> {
  try {
    const { data } = await httpClient.get<RiotAccountDto>(RIOT_ACCOUNT, { signal });
    return { ...data, linkedAt: new Date(data.linkedAt) };
  } catch (error) {
    if (error instanceof ApiError && error.code === 'riot_account_not_linked') return null;
    throw error;
  }
}

export async function linkRiotAccount(account: RiotAccountInput): Promise<void> {
  await httpClient.put(RIOT_ACCOUNT, account);
}

export async function unlinkRiotAccount(): Promise<void> {
  await httpClient.delete(RIOT_ACCOUNT);
}

export async function getLeague(signal: AbortSignal): Promise<readonly LeagueEntry[]> {
  const { data } = await httpClient.get<LeagueDto>(`${RIOT_ACCOUNT}/league`, { signal });
  return data.items;
}

const matchUrl = (matchId: string): string =>
  `${RIOT_ACCOUNT}/matches/${encodeURIComponent(matchId)}`;

const participantUrl = (matchId: string, number: number): string =>
  `${matchUrl(matchId)}/participants/${String(number)}`;

async function getMatchPage(
  url: string,
  type: MatchType,
  page: number,
  signal: AbortSignal,
): Promise<readonly Match[]> {
  const { data } = await httpClient.get<MatchPageDto>(url, {
    params: { type, page, pageSize: MATCHES_PER_PAGE },
    signal,
  });
  return data.items.map((match) => ({ ...match, startedAt: new Date(match.startedAt) }));
}

export async function getMatches(
  type: MatchType,
  page: number,
  signal: AbortSignal,
): Promise<readonly Match[]> {
  return await getMatchPage(`${RIOT_ACCOUNT}/matches`, type, page, signal);
}

export async function getMatch(matchId: string, signal: AbortSignal): Promise<MatchDetail> {
  const { data } = await httpClient.get<MatchDetailDto>(matchUrl(matchId), { signal });
  return { ...data, startedAt: new Date(data.startedAt) };
}

export async function getParticipant(
  matchId: string,
  number: number,
  signal: AbortSignal,
): Promise<ParticipantProfile> {
  const url = participantUrl(matchId, number);
  const { data } = await httpClient.get<ParticipantProfile>(url, { signal });
  return data;
}

export async function getParticipantMatches(
  matchId: string,
  number: number,
  type: MatchType,
  page: number,
  signal: AbortSignal,
): Promise<readonly Match[]> {
  const url = `${participantUrl(matchId, number)}/matches`;
  return await getMatchPage(url, type, page, signal);
}
