import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { PostBuild } from '#/modules/community/domain/post';

interface BuildSummaryProps {
  readonly build: PostBuild;
  // A link would leave the form, and what is written in it.
  readonly linksToChampion?: boolean;
}

export function BuildSummary({ build, linksToChampion = false }: BuildSummaryProps) {
  const { t } = useTranslation('community');
  const { champion, items } = build;

  return (
    <div className="flex flex-col gap-3 bg-panel p-4">
      <div className="flex items-center gap-4">
        <img
          src={champion.imageUrl}
          alt=""
          width={120}
          height={120}
          className="size-20 shrink-0 border-b-4 border-accent"
        />
        <p lang="en" className="min-w-0 font-display text-3xl font-black wrap-anywhere">
          {linksToChampion ? (
            <Link
              to={`/champions/${champion.id}`}
              className="inline-flex min-h-11 items-center underline hover:text-accent"
            >
              {champion.name}
            </Link>
          ) : (
            champion.name
          )}
        </p>
      </div>
      <ul aria-label={t(($) => $.post.items)} className="grid sm:grid-cols-2 sm:gap-x-4">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-3 border-t border-line py-2 font-semibold"
          >
            <img src={item.imageUrl} alt="" width={64} height={64} className="size-11" />
            <span lang="en" className="min-w-0">
              {item.name}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
