import type { RiotId } from '#/modules/player/domain/riot-account';

export type MatchType = 'ranked' | 'normal';

export const MATCH_TYPES: readonly MatchType[] = ['ranked', 'normal'];

export const POSITIONS = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY'] as const;

export type Position = (typeof POSITIONS)[number];

export const isPosition = (value: string): value is Position =>
  POSITIONS.some((position) => position === value);

export type MatchMode =
  | 'draft'
  | 'soloDuo'
  | 'blind'
  | 'flex'
  | 'aram'
  | 'swiftplay'
  | 'quickplay'
  | 'clash'
  | 'urf'
  | 'arena'
  | 'aramMayhem'
  | 'other';

const MODES: Partial<Record<number, MatchMode>> = {
  400: 'draft',
  420: 'soloDuo',
  430: 'blind',
  440: 'flex',
  450: 'aram',
  480: 'swiftplay',
  490: 'quickplay',
  700: 'clash',
  900: 'urf',
  1700: 'arena',
  1710: 'arena',
  1900: 'urf',
  2400: 'aramMayhem',
};

export const modeOf = (queueId: number): MatchMode => MODES[queueId] ?? 'other';

export interface MatchChampion {
  readonly id: string;
  readonly name: string;
  readonly imageUrl: string;
}

// The catalogue may not know its name, or not have it at all.
export interface MatchPicture {
  readonly id: number;
  readonly name: string | null;
  readonly imageUrl: string | null;
}

// What a player did more than anyone else in the match.
export type Highlight = 'damage' | 'gold' | 'kills' | 'assists' | 'vision';

export interface LineupPlayer {
  readonly number: number;
  readonly team: number;
  readonly riotId: RiotId | null;
  readonly champion: MatchChampion | null;
  // The player whose matches are listed.
  readonly isOwner: boolean;
}

export interface RunesSummary {
  readonly keystone: MatchPicture;
  readonly secondary: MatchPicture;
}

export interface Match {
  readonly id: string;
  readonly champion: MatchChampion | null;
  readonly queueId: number;
  readonly position: string | null;
  readonly win: boolean;
  readonly remake: boolean;
  readonly kills: number;
  readonly deaths: number;
  readonly assists: number;
  readonly minions: number;
  readonly items: readonly MatchPicture[];
  // Null when Riot does not send it.
  readonly level: number | null;
  readonly spells: readonly MatchPicture[];
  readonly runes: RunesSummary | null;
  readonly damage: number;
  readonly gold: number;
  readonly visionScore: number | null;
  readonly largestMultiKill: number | null;
  readonly killParticipation: number | null;
  readonly highlights: readonly Highlight[];
  readonly lineup: readonly LineupPlayer[];
  readonly durationSeconds: number;
  readonly startedAt: Date;
}

export type MatchResult = 'remake' | 'win' | 'loss';

export function resultOf({ remake, win }: Pick<Match, 'remake' | 'win'>): MatchResult {
  if (remake) return 'remake';
  return win ? 'win' : 'loss';
}

// Null without deaths, where there is nothing to divide by.
export const kdaOf = ({
  kills,
  deaths,
  assists,
}: Pick<Match, 'kills' | 'deaths' | 'assists'>): number | null =>
  deaths === 0 ? null : (kills + assists) / deaths;

export const perMinute = (total: number, durationSeconds: number): number =>
  durationSeconds === 0 ? 0 : Math.round((total * 60) / durationSeconds);

export type MultiKill = 'double' | 'triple' | 'quadra' | 'penta';

const MULTI_KILLS: Partial<Record<number, MultiKill>> = {
  2: 'double',
  3: 'triple',
  4: 'quadra',
  5: 'penta',
};

export function multiKillOf({
  remake,
  largestMultiKill,
}: Pick<Match, 'remake' | 'largestMultiKill'>): MultiKill | null {
  if (remake || largestMultiKill === null) return null;
  return MULTI_KILLS[largestMultiKill] ?? null;
}

export interface LineupTeam {
  readonly team: number;
  readonly isOwners: boolean;
  readonly players: readonly LineupPlayer[];
}

// The team of the owner first.
export function lineupTeamsOf(lineup: readonly LineupPlayer[]): LineupTeam[] {
  return [...new Set(lineup.map(({ team }) => team))]
    .map((team) => {
      const players = lineup.filter((player) => player.team === team);
      return { team, isOwners: players.some(({ isOwner }) => isOwner), players };
    })
    .sort((a, b) => Number(b.isOwners) - Number(a.isOwners));
}

export const clockOf = (seconds: number): string =>
  `${String(Math.floor(seconds / 60))}:${String(seconds % 60).padStart(2, '0')}`;

export interface MatchMonth {
  readonly key: string;
  readonly date: Date;
  readonly matches: readonly Match[];
}

// Months as seen in the time zone of the browser, in the order the matches come.
export function groupByMonth(matches: readonly Match[]): MatchMonth[] {
  const months = new Map<string, Match[]>();
  for (const match of matches) {
    const { startedAt } = match;
    const key = `${String(startedAt.getFullYear())}-${String(startedAt.getMonth() + 1)}`;
    const month = months.get(key);
    if (month) month.push(match);
    else months.set(key, [match]);
  }
  return [...months].flatMap(([key, grouped]) => {
    const [first] = grouped;
    return first ? [{ key, date: first.startedAt, matches: grouped }] : [];
  });
}
