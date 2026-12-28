import type { Tier } from '#/modules/player/domain/league';

export const TIER_COLORS: Record<Tier, string> = {
  IRON: '#b3a7a2',
  BRONZE: '#e0965f',
  SILVER: '#bccde0',
  GOLD: '#ffc94d',
  PLATINUM: '#45dccb',
  EMERALD: '#35e58a',
  DIAMOND: '#86adff',
  MASTER: '#d08fff',
  GRANDMASTER: '#ff7d72',
  CHALLENGER: '#ffdf70',
};

export const UNRANKED = '#a3afc8';
