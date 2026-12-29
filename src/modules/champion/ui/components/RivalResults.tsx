import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useChampions } from '#/modules/champion/hooks/use-champions';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';

interface RivalResultsProps {
  readonly search: string;
  readonly championId: string;
}

const MAX_RIVALS = 6;

export function RivalResults({ search, championId }: RivalResultsProps) {
  const { t } = useTranslation('champion');
  const { data, error, refetch } = useChampions(
    {
      tag: null,
      search,
      page: 1,
      // One more, in case the champion of the page is among them.
      pageSize: MAX_RIVALS + 1,
    },
    search !== '',
  );

  if (search === '') return null;
  if (error) return <ErrorState code={errorCodeOf(error)} onRetry={() => void refetch()} />;
  if (!data) return <Spinner />;

  const rivals = data.items.filter(({ id }) => id !== championId).slice(0, MAX_RIVALS);
  if (rivals.length === 0) {
    return (
      <p role="status" className="mt-3 text-muted">
        {t(($) => $.compare.noResults)}
      </p>
    );
  }

  return (
    <ul className="mt-3 flex flex-wrap gap-2">
      {rivals.map(({ id, name, imageUrl }) => (
        <li key={id}>
          <Link
            to={`?vs=${id}`}
            replace
            className="flex min-h-11 items-center gap-2 rounded-md bg-tint pr-3 font-semibold text-on-tint hover:bg-tint-hover"
          >
            <img
              src={imageUrl}
              alt=""
              width={44}
              height={44}
              loading="lazy"
              className="size-11 rounded-l-md"
            />
            <span lang="en">{name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
