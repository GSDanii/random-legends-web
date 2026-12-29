import {
  kdaOf,
  modeOf,
  resultOf,
  type Match,
  type MatchChampion,
} from '#/modules/player/domain/match';

const MAX_CHAMPIONS = 3;

export interface ChampionForm {
  readonly champion: MatchChampion;
  readonly games: number;
  readonly wins: number;
}

export interface RecentForm {
  readonly games: number;
  readonly wins: number;
  readonly losses: number;
  readonly kda: number | null;
  readonly champions: readonly ChampionForm[];
}

function championsOf(matches: readonly Match[]): ChampionForm[] {
  const forms = new Map<string, ChampionForm>();
  for (const { champion, win } of matches) {
    if (!champion) continue;
    const { games, wins } = forms.get(champion.id) ?? { games: 0, wins: 0 };
    forms.set(champion.id, { champion, games: games + 1, wins: wins + Number(win) });
  }
  return [...forms.values()].sort((a, b) => b.games - a.games).slice(0, MAX_CHAMPIONS);
}

// Riot does not allow win rates of Arena, and a remake is neither won nor lost.
export function recentFormOf(matches: readonly Match[]): RecentForm | null {
  const counted = matches.filter(
    (match) => resultOf(match) !== 'remake' && modeOf(match.queueId) !== 'arena',
  );
  if (counted.length === 0) return null;

  const sumOf = (stat: 'kills' | 'deaths' | 'assists') =>
    counted.reduce((total, match) => total + match[stat], 0);
  const wins = counted.filter(({ win }) => win).length;

  return {
    games: counted.length,
    wins,
    losses: counted.length - wins,
    kda: kdaOf({ kills: sumOf('kills'), deaths: sumOf('deaths'), assists: sumOf('assists') }),
    champions: championsOf(counted),
  };
}
