import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  groupByMonth,
  MATCH_TYPES,
  type Match,
  type MatchType,
} from '#/modules/player/domain/match';
import type { MatchFeed } from '#/modules/player/hooks/use-match-feed';
import { RecentFormPanel } from '#/modules/player/ui/components/RecentFormPanel';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { retryAfterOf } from '#/shared/domain/retry-after-of';
import { useLanguage } from '#/shared/hooks/use-language';
import { ErrorState } from '#/shared/ui/ErrorState';
import { LoadMore } from '#/shared/ui/LoadMore';
import { Spinner } from '#/shared/ui/Spinner';

interface MatchListProps {
  readonly feed: MatchFeed;
  readonly type: MatchType;
  readonly onTypeChange: (type: MatchType) => void;
  // One list item.
  readonly renderMatch: (match: Match) => ReactNode;
  readonly headingLevel?: 2 | 3;
}

export function MatchList({
  feed,
  type,
  onTypeChange,
  renderMatch,
  headingLevel = 3,
}: MatchListProps) {
  const { t } = useTranslation('player');
  const { language } = useLanguage();
  const { matches, error, hasMore, isLoadingMore, loadMoreFailed, loadMore, retry } = feed;
  const Title = headingLevel === 2 ? 'h2' : 'h3';
  const MonthTitle = headingLevel === 2 ? 'h3' : 'h4';
  const monthFormat = new Intl.DateTimeFormat(language, { month: 'long', year: 'numeric' });

  const content = () => {
    if (!matches) {
      return error ? (
        <ErrorState
          code={errorCodeOf(error)}
          retryAfterSeconds={retryAfterOf(error)}
          onRetry={retry}
        />
      ) : (
        <Spinner />
      );
    }
    if (matches.length === 0 && !hasMore) {
      return <p className="panel text-muted">{t(($) => $.matches.empty)}</p>;
    }
    return (
      <>
        <RecentFormPanel matches={matches} />
        {groupByMonth(matches).map((month) => (
          <div key={month.key} className="mb-3">
            <MonthTitle className="mb-2 text-sm text-muted">
              {monthFormat.format(month.date)}
            </MonthTitle>
            <ul className="flex flex-col gap-2">{month.matches.map(renderMatch)}</ul>
          </div>
        ))}
        {hasMore ? (
          <LoadMore
            error={loadMoreFailed ? error : null}
            isLoading={isLoadingMore}
            onLoadMore={loadMore}
          />
        ) : (
          <p className="py-4 text-muted">{t(($) => $.matches.end)}</p>
        )}
      </>
    );
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <Title className="text-xl">{t(($) => $.matches.title)}</Title>
        <div role="group" aria-label={t(($) => $.matches.type)} className="segmented">
          {MATCH_TYPES.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === type}
              className="segment"
              onClick={() => {
                onTypeChange(option);
              }}
            >
              {t(($) => $.types[option])}
            </button>
          ))}
        </div>
      </div>
      <p className="mb-3 text-sm text-muted">{t(($) => $.matches.notice)}</p>
      {content()}
    </div>
  );
}
