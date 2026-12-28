import type { LeagueEntry } from '#/modules/player/domain/league';
import type { Match } from '#/modules/player/domain/match';
import type { MatchDetail } from '#/modules/player/domain/match-detail';
import type { RiotAccountInput } from '#/modules/player/domain/riot-account';

export type RiotAccountDto = RiotAccountInput & {
  readonly linkedAt: string;
};

export interface LeagueDto {
  readonly items: readonly LeagueEntry[];
}

export type MatchDto = Omit<Match, 'startedAt'> & {
  readonly startedAt: string;
};

export interface MatchPageDto {
  readonly items: readonly MatchDto[];
  readonly page: number;
  readonly pageSize: number;
}

export type MatchDetailDto = Omit<MatchDetail, 'startedAt'> & {
  readonly startedAt: string;
};
