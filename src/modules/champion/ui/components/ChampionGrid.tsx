import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { ChampionSummary } from '#/modules/champion/domain/champion';

interface ChampionGridProps {
  readonly champions: readonly ChampionSummary[];
  // Fits in a side column.
  readonly isCompact?: boolean;
}

export function ChampionGrid({ champions, isCompact = false }: ChampionGridProps) {
  const { t } = useTranslation('champion');

  return (
    <ul
      className={`grid grid-cols-2 gap-3.5 ${isCompact ? 'nav:grid-cols-[repeat(auto-fill,minmax(8.75rem,1fr))]' : 'nav:grid-cols-[repeat(auto-fill,minmax(10.625rem,1fr))]'}`}
    >
      {champions.map((champion) => (
        <li key={champion.id}>
          <Link
            to={`/champions/${champion.id}`}
            className="group relative block aspect-4/5 rounded-lg bg-panel"
          >
            <span className="absolute inset-0 overflow-hidden rounded-lg">
              <img
                src={champion.portraitUrl}
                alt=""
                width={308}
                height={560}
                loading="lazy"
                className="size-full scale-105 object-cover object-top transition-transform duration-300 group-hover:scale-110"
              />
            </span>
            <span className="absolute inset-x-0 bottom-0 rounded-b-lg bg-linear-to-t from-background via-background/80 to-transparent px-3.5 pt-11 pb-3">
              <span lang="en" className="block text-base leading-snug font-semibold wrap-anywhere">
                {champion.name}
              </span>{' '}
              <span className="block text-sm text-fg/80">
                {champion.tags.map((tag) => t(($) => $.tags[tag])).join(', ')}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
