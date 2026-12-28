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
      <ul className="flex flex-wrap gap-2">
        {[null, ...CHAMPION_TAGS].map((tag) => (
          <li key={tag ?? 'all'}>
            <Link
              to={toFor(tag)}
              aria-current={tag === selected ? 'true' : undefined}
              className="flex min-h-11 items-center border border-line px-4 text-sm font-semibold hover:border-fg aria-current:border-accent aria-current:bg-accent aria-current:text-on-accent"
            >
              {tag === null ? t(($) => $.filter.all) : t(($) => $.tags[tag])}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
