export const PLATFORMS = [
  'br1',
  'eun1',
  'euw1',
  'jp1',
  'kr',
  'la1',
  'la2',
  'me1',
  'na1',
  'oc1',
  'ru',
  'sg2',
  'tr1',
  'tw2',
  'vn2',
] as const;

export type Platform = (typeof PLATFORMS)[number];

export interface RiotId {
  readonly gameName: string;
  readonly tagLine: string;
}

export const riotIdText = ({ gameName, tagLine }: RiotId): string => `${gameName}#${tagLine}`;

export interface RiotAccountInput {
  readonly gameName: string;
  readonly tagLine: string;
  readonly platform: Platform;
}

export interface RiotAccount extends RiotAccountInput {
  readonly linkedAt: Date;
}
