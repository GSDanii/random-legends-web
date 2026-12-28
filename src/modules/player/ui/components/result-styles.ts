import type { MatchResult } from '#/modules/player/domain/match';

export const BACKGROUNDS: Record<MatchResult, string> = {
  win: 'from-win/15',
  loss: 'from-lose/15',
  remake: 'from-line/50',
};

export const FRAMES: Record<MatchResult, string> = {
  win: 'border-win',
  loss: 'border-lose',
  remake: 'border-line',
};

// The line colour is too dark for text, so a remake only takes it in its frame and background.
export const TEXTS: Record<MatchResult, string> = {
  win: 'text-win',
  loss: 'text-lose',
  remake: 'text-muted',
};
