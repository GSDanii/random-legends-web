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
    <div className="flex flex-col gap-3 rounded-lg bg-raised p-3.5">
      <div className="flex items-center gap-4">
        <img
          src={champion.imageUrl}
          alt=""
          width={120}
          height={120}
          className="size-14 shrink-0 rounded-md"
        />
        <p lang="en" className="min-w-0 text-lg font-semibold wrap-anywhere">
          {linksToChampion ? (
            <Link to={`/champions/${champion.id}`} className="text-link">
              {champion.name}
            </Link>
          ) : (
            champion.name
          )}
        </p>
      </div>
      <ul aria-label={t(($) => $.post.items)} className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.id} className="flex min-w-0 items-center gap-3 font-medium">
            <img src={item.imageUrl} alt="" width={64} height={64} className="size-10 rounded-sm" />
            <span lang="en" className="min-w-0">
              {item.name}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
