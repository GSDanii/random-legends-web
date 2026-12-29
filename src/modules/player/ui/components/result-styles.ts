import type { MatchResult } from '#/modules/player/domain/match';
import type { TagTone } from '#/shared/ui/Tag';

export const BACKGROUNDS: Record<MatchResult, string> = {
  win: 'border-win from-win/22',
  loss: 'border-lose from-lose/22',
  remake: 'border-muted from-hover',
};

export const BARS: Record<MatchResult, string> = {
  win: 'bg-win',
  loss: 'bg-lose',
  remake: 'bg-muted',
};

export const RINGS: Record<MatchResult, string> = {
  win: 'ring-win',
  loss: 'ring-lose',
  remake: 'ring-muted',
};

export const TEXTS: Record<MatchResult, string> = {
  win: 'text-win',
  loss: 'text-lose',
  remake: 'text-muted',
};

export const TONES: Record<MatchResult, TagTone> = {
  win: 'win',
  loss: 'loss',
  remake: 'neutral',
};
