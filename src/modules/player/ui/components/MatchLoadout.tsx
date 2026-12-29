import { useTranslation } from 'react-i18next';
import type { Match, MatchPicture } from '#/modules/player/domain/match';

interface MatchLoadoutProps {
  readonly spells: Match['spells'];
  readonly runes: Match['runes'];
  readonly iconClassName: string;
}

// Summoner spells in the first column, runes in the second.
export function MatchLoadout({ spells, runes, iconClassName }: MatchLoadoutProps) {
  const { t } = useTranslation('player');
  if (spells.length === 0 && !runes) return null;

  const icons = (pictures: readonly MatchPicture[], shape: string) => (
    <div className="flex flex-col gap-1">
      {pictures.map(({ name, imageUrl }, slot) =>
        imageUrl === null ? (
          <span key={slot} aria-hidden="true" className={`bg-raised ${iconClassName} ${shape}`} />
        ) : (
          <img key={slot} src={imageUrl} alt={name ?? ''} className={`${iconClassName} ${shape}`} />
        ),
      )}
    </div>
  );

  return (
    <div role="group" aria-label={t(($) => $.matches.loadout)} className="flex shrink-0 gap-1">
      {icons(spells, 'rounded-[7px]')}
      {runes && icons([runes.keystone, runes.secondary], 'rounded-full bg-background p-0.5')}
    </div>
  );
}
