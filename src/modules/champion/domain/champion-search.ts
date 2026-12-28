import type { ChampionSummary } from '#/modules/champion/domain/champion';
import type { ChampionFilters } from '#/modules/champion/domain/champion-filters';

export interface ChampionSearch extends ChampionFilters {
  readonly pageSize: number;
}

export interface ChampionPage {
  readonly items: readonly ChampionSummary[];
  readonly total: number;
}
