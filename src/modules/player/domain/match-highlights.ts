import type { Participant } from '#/modules/player/domain/match-detail';

const HIGHLIGHTS = ['damage', 'gold', 'kills', 'assists'] as const;

export type Highlight = (typeof HIGHLIGHTS)[number];

// What a player did more than anyone else in the match.
export const highlightsOf = (
  player: Participant,
  participants: readonly Participant[],
): Highlight[] =>
  HIGHLIGHTS.filter((stat) =>
    participants.every((other) => other.number === player.number || other[stat] < player[stat]),
  );

export const perMinute = (total: number, durationSeconds: number): number =>
  durationSeconds === 0 ? 0 : Math.round((total * 60) / durationSeconds);
