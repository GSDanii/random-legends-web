import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { groupByMonth, MATCH_TYPES, type MatchType } from '#/modules/player/domain/match';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { useRiotMatches } from '#/modules/player/hooks/use-riot-matches';
import { MatchCard } from '#/modules/player/ui/components/MatchCard';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { retryAfterOf } from '#/shared/domain/retry-after-of';
import { useLanguage } from '#/shared/hooks/use-language';
import { ErrorState } from '#/shared/ui/ErrorState';
import { LoadMore } from '#/shared/ui/LoadMore';
import { Spinner } from '#/shared/ui/Spinner';

interface MatchListProps {
  readonly account: RiotAccount;
}

export function MatchList({ account }: MatchListProps) {
  const { t } = useTranslation('player');
  const { language } = useLanguage();
  const [type, setType] = useState<MatchType>('ranked');
  const { matches, error, hasMore, isLoadingMore, loadMoreFailed, loadMore, retry } =
    useRiotMatches(account, type);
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
      return <p className="py-4">{t(($) => $.matches.empty)}</p>;
    }
    return (
      <>
        {groupByMonth(matches).map((month) => (
          <div key={month.key} className="mb-4">
            <h4 className="mb-2 font-bold text-muted">{monthFormat.format(month.date)}</h4>
            <ul className="flex flex-col gap-2">
              {month.matches.map((match) => (
                <MatchCard key={match.id} match={match} />
              ))}
            </ul>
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
      <h3 className="mb-3 text-2xl">{t(($) => $.matches.title)}</h3>
      <div role="group" aria-label={t(($) => $.matches.type)} className="mb-3 flex flex-wrap gap-2">
        {MATCH_TYPES.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === type}
            className="min-h-11 cursor-pointer border border-line px-4 text-sm font-semibold hover:border-fg aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent"
            onClick={() => {
              setType(option);
            }}
          >
            {t(($) => $.types[option])}
          </button>
        ))}
      </div>
      <p className="mb-3 text-sm text-muted">{t(($) => $.matches.notice)}</p>
      {content()}
    </div>
  );
}
