import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { CHAMPION_TAGS, type ChampionTag } from '#/modules/champion/domain/champion';

interface TagFilterProps {
  readonly selected: ChampionTag | null;
  readonly toFor: (tag: ChampionTag | null) => string;
}

export function TagFilter({ selected, toFor }: TagFilterProps) {
  const { t } = useTranslation('champion');

  return (
    <nav aria-label={t(($) => $.filter.label)}>
      <ul className="segmented">
        {[null, ...CHAMPION_TAGS].map((tag) => (
          <li key={tag ?? 'all'}>
            <Link
              to={toFor(tag)}
              aria-current={tag === selected ? 'true' : undefined}
              className="segment"
            >
              {tag === null ? t(($) => $.filter.all) : t(($) => $.tags[tag])}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
