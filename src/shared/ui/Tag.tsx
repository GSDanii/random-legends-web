import type { ReactNode } from 'react';

export type TagTone = 'neutral' | 'accent' | 'gold' | 'win' | 'loss';

const tones: Record<TagTone, string> = {
  neutral: 'bg-tint text-on-tint',
  accent: 'bg-accent/18 text-accent',
  gold: 'bg-gold/15 text-gold',
  win: 'bg-win/15 text-win',
  loss: 'bg-lose/15 text-lose',
};

interface TagProps {
  readonly tone?: TagTone;
  readonly children: ReactNode;
}

export function Tag({ tone = 'neutral', children }: TagProps) {
  return (
    <span
      className={`inline-flex min-h-6 items-center rounded-sm px-2 text-xs font-semibold ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
