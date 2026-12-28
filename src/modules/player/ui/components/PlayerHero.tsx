import type { ReactNode } from 'react';
import { useChampionArt } from '#/modules/champion/hooks/use-champion-art';
import type { MatchChampion } from '#/modules/player/domain/match';
import { Banner } from '#/shared/ui/Banner';

interface PlayerHeroProps {
  readonly champion: MatchChampion | null;
  readonly children: ReactNode;
}

export function PlayerHero({ champion, children }: PlayerHeroProps) {
  const art = useChampionArt(champion?.id ?? null);

  return (
    <Banner art={art}>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4 nav:min-h-40">
        {champion && (
          <img
            src={champion.imageUrl}
            alt=""
            className="size-20 shrink-0 rounded-full ring-3 ring-accent ring-offset-4 ring-offset-background nav:size-28"
          />
        )}
        <div className="min-w-0 flex-1 basis-60">{children}</div>
      </div>
    </Banner>
  );
}
