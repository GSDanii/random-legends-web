import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { ChampionSummary } from '#/modules/champion/domain/champion';

interface ChampionGridProps {
  readonly champions: readonly ChampionSummary[];
}

export function ChampionGrid({ champions }: ChampionGridProps) {
  const { t } = useTranslation('champion');

  return (
    <ul className="grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-6">
      {champions.map((champion) => (
        <li key={champion.id}>
          <Link to={`/champions/${champion.id}`} className="group block bg-panel">
            <img
              src={champion.portraitUrl}
              alt=""
              width={308}
              height={560}
              loading="lazy"
              className="aspect-3/4 h-auto w-full object-cover object-top group-hover:brightness-125"
            />
            <span lang="en" className="block px-3 pt-2 font-display text-xl font-black">
              {champion.name}
            </span>{' '}
            <span className="block px-3 pb-3 text-sm text-muted">
              {champion.tags.map((tag) => t(($) => $.tags[tag])).join(', ')}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
