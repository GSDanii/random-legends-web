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

export interface MatchItem {
  readonly id: number;
  readonly name: string | null;
  readonly imageUrl: string | null;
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
  readonly items: readonly MatchItem[];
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
