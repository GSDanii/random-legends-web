import type { ChampionStats } from '#/modules/champion/domain/champion-stats';

export const CHAMPION_TAGS = [
  'Assassin',
  'Fighter',
  'Mage',
  'Marksman',
  'Support',
  'Tank',
] as const;

export type ChampionTag = (typeof CHAMPION_TAGS)[number];

export interface ChampionSummary {
  readonly id: string;
  readonly name: string;
  readonly title: string;
  readonly tags: readonly ChampionTag[];
  readonly imageUrl: string;
  readonly portraitUrl: string;
}

export interface ChampionSkin {
  readonly num: number;
  readonly name: string;
  readonly splashUrl: string;
}

export interface Champion extends ChampionSummary {
  readonly lore: string;
  readonly resource: string | null;
  readonly difficulty: number;
  readonly allyTips: readonly string[];
  readonly enemyTips: readonly string[];
  readonly stats: ChampionStats;
  readonly skins: readonly ChampionSkin[];
}

export const isChampionTag = (value: string): value is ChampionTag =>
  CHAMPION_TAGS.some((tag) => tag === value);

// The id goes into the path of a request, so anything else is not even asked for.
export const isChampionId = (value: string): boolean => /^[A-Za-z0-9]+$/.test(value);
