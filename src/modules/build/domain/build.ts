import type { ChampionSummary } from '#/modules/champion/domain/champion';

export interface Item {
  readonly id: number;
  readonly name: string;
  readonly gold: number;
  readonly imageUrl: string;
}

export interface Build {
  readonly champion: ChampionSummary;
  readonly boots: Item;
  readonly items: readonly Item[];
}

export const totalGold = ({ boots, items }: Build): number =>
  items.reduce((total, item) => total + item.gold, boots.gold);
