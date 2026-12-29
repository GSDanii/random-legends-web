import { useTranslation } from 'react-i18next';
import type { MatchPicture } from '#/modules/player/domain/match';

interface MatchItemsProps {
  readonly items: readonly MatchPicture[];
  readonly className: string;
  readonly iconClassName: string;
}

export function MatchItems({ items, className, iconClassName }: MatchItemsProps) {
  const { t } = useTranslation('player');

  return (
    <ul aria-label={t(($) => $.matches.items)} className={className}>
      {items.map(
        (item, slot) =>
          item.imageUrl !== null && (
            // The same item can fill several slots.
            <li key={slot}>
              <img src={item.imageUrl} alt={item.name ?? ''} className={iconClassName} />
            </li>
          ),
      )}
    </ul>
  );
}
