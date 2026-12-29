import { useTranslation } from 'react-i18next';
import type { MatchChampion } from '#/modules/player/domain/match';

interface ChampionPortraitProps {
  readonly champion: MatchChampion | null;
  readonly level: number | null;
  readonly className: string;
}

// The name of the champion is always written next to it.
export function ChampionPortrait({ champion, level, className }: ChampionPortraitProps) {
  const { t } = useTranslation('player');
  const icon = `block rounded-lg bg-raised ${className}`;

  return (
    <div className="relative shrink-0 self-start">
      {champion ? (
        <img src={champion.imageUrl} alt="" className={icon} />
      ) : (
        <span aria-hidden="true" className={icon} />
      )}
      {level !== null && (
        <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-sm bg-background px-1.5 text-xs leading-5 font-bold tabular-nums">
          <span className="sr-only">{t(($) => $.matches.level)} </span>
          {level}
        </span>
      )}
    </div>
  );
}
