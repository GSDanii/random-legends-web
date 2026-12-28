export const RADAR_STATS = [
  'hp',
  'armor',
  'spellblock',
  'attackdamage',
  'attackrange',
  'movespeed',
] as const;

export const STAT_NAMES = [...RADAR_STATS, 'attackspeed', 'hpregen'] as const;

export type RadarStat = (typeof RADAR_STATS)[number];
export type StatName = (typeof STAT_NAMES)[number];
export type ChampionStats = Readonly<Record<StatName, number>>;

const RADAR_RANGES: Record<RadarStat, readonly [min: number, max: number]> = {
  hp: [400, 700],
  armor: [15, 45],
  spellblock: [20, 40],
  attackdamage: [40, 70],
  attackrange: [100, 650],
  movespeed: [310, 360],
};

export function toRadarRatio(stat: RadarStat, value: number): number {
  const [min, max] = RADAR_RANGES[stat];
  return Math.min(1, Math.max(0, (value - min) / (max - min)));
}
