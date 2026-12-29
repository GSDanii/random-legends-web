export const QUEUES = ['SOLO', 'FLEX'] as const;

export type Queue = (typeof QUEUES)[number];

export const TIERS = [
  'IRON',
  'BRONZE',
  'SILVER',
  'GOLD',
  'PLATINUM',
  'EMERALD',
  'DIAMOND',
  'MASTER',
  'GRANDMASTER',
  'CHALLENGER',
] as const;

export type Tier = (typeof TIERS)[number];

export const isTier = (value: string): value is Tier => TIERS.some((tier) => tier === value);

export interface LeagueEntry {
  readonly queue: Queue;
  readonly tier: string;
  readonly division: string | null;
  readonly points: number;
  readonly wins: number;
  readonly losses: number;
}
