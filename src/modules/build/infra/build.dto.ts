import type { ChampionSummaryDto } from '#/modules/champion/infra/champion.dto';

export interface ItemDto {
  readonly id: number;
  readonly name: string;
  readonly gold: number;
  readonly imageUrl: string;
}

export interface RandomBuildDto {
  readonly champion: ChampionSummaryDto;
  readonly boots: ItemDto;
  readonly items: readonly ItemDto[];
}
