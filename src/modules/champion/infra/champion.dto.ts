import type { ChampionSkin, ChampionTag } from '#/modules/champion/domain/champion';
import type { ChampionStats } from '#/modules/champion/domain/champion-stats';

export interface ChampionSummaryDto {
  readonly id: string;
  readonly name: string;
  readonly title: string;
  readonly tags: readonly ChampionTag[];
  readonly imageUrl: string;
  readonly portraitUrl: string;
}

export interface ChampionDto extends ChampionSummaryDto {
  readonly lore: string;
  readonly resource: string;
  readonly difficulty: number;
  readonly allyTips: readonly string[];
  readonly enemyTips: readonly string[];
  readonly stats: ChampionStats;
  readonly skins: readonly ChampionSkin[];
}

export interface ChampionPageDto {
  readonly items: readonly ChampionSummaryDto[];
  readonly page: number;
  readonly pageSize: number;
  readonly total: number;
}

export interface ChampionRotationDto {
  readonly champions: readonly ChampionSummaryDto[];
  readonly newPlayerChampions: readonly ChampionSummaryDto[];
}
