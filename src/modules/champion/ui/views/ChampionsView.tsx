import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import {
  CHAMPIONS_PER_PAGE,
  MAX_SEARCH_LENGTH,
  parseChampionFilters,
  toChampionQuery,
  type ChampionFilters,
} from '#/modules/champion/domain/champion-filters';
import { useChampions } from '#/modules/champion/hooks/use-champions';
import { ChampionGrid } from '#/modules/champion/ui/components/ChampionGrid';
import { Pagination } from '#/modules/champion/ui/components/Pagination';
import { TagFilter } from '#/modules/champion/ui/components/TagFilter';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { useDocumentTitle } from '#/shared/hooks/use-document-title';
import { Container } from '#/shared/ui/Container';
import { ErrorState } from '#/shared/ui/ErrorState';
import { SearchField } from '#/shared/ui/SearchField';
import { Spinner } from '#/shared/ui/Spinner';

export function ChampionsView() {
  const { t } = useTranslation('champion');
  const [params, setParams] = useSearchParams();
  const filters = parseChampionFilters(params);
  const { data, error, isPlaceholderData, refetch } = useChampions({
    ...filters,
    pageSize: CHAMPIONS_PER_PAGE,
  });
  useDocumentTitle(t(($) => $.list.title));

  const toFor = (changes: Partial<ChampionFilters>): string =>
    `?${toChampionQuery({ ...filters, page: 1, ...changes })}`;

  const content = () => {
    if (error) return <ErrorState code={errorCodeOf(error)} onRetry={() => void refetch()} />;
    if (!data) return <Spinner />;
    if (data.total === 0) return <p className="panel text-muted">{t(($) => $.list.empty)}</p>;
    if (data.items.length === 0 && !isPlaceholderData) {
      return (
        <p className="panel">
          {t(($) => $.list.pageNotFound)}{' '}
          <Link to={toFor({})} className="font-semibold underline">
            {t(($) => $.list.firstPage)}
          </Link>
        </p>
      );
    }
    return (
      <div className="flex flex-col gap-6">
        <ChampionGrid champions={data.items} />
        <Pagination
          page={filters.page}
          pageCount={Math.ceil(data.total / CHAMPIONS_PER_PAGE)}
          toFor={(page) => toFor({ page })}
        />
      </div>
    );
  };

  return (
    <Container>
      <div className="flex flex-wrap items-baseline gap-x-3">
        <h1>{t(($) => $.list.title)}</h1>
        <p role="status" className="text-muted">
          {data && !isPlaceholderData && t(($) => $.list.results, { count: data.total })}
        </p>
      </div>
      <div className="flex flex-col gap-3 wide:flex-row wide:items-end wide:justify-between">
        <TagFilter selected={filters.tag} toFor={(tag) => toFor({ tag })} />
        <div className="wide:w-72">
          <SearchField
            label={t(($) => $.list.search)}
            value={filters.search}
            maxLength={MAX_SEARCH_LENGTH}
            onSearch={(search) => {
              // Typing does not fill the history with one entry per pause.
              setParams(toChampionQuery({ ...filters, search, page: 1 }), { replace: true });
            }}
          />
        </div>
      </div>
      {content()}
    </Container>
  );
}
