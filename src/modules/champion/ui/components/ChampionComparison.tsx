import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { isChampionId, type Champion } from '#/modules/champion/domain/champion';
import { MAX_SEARCH_LENGTH } from '#/modules/champion/domain/champion-filters';
import { useChampion } from '#/modules/champion/hooks/use-champion';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { SearchField } from '#/shared/ui/SearchField';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';
import { RivalResults } from './RivalResults';
import { StatsRadar } from './StatsRadar';
import { StatsTable } from './StatsTable';

interface ChampionComparisonProps {
  readonly champion: Champion;
}

export function ChampionComparison({ champion }: ChampionComparisonProps) {
  const { t } = useTranslation('champion');
  const [params] = useSearchParams();
  const [search, setSearch] = useState('');
  const versus = params.get('vs');
  const isSelf = versus === champion.id;
  const rivalId = isSelf ? null : versus;
  const rival = useChampion(rivalId);
  const isUnknown = rivalId !== null && !isChampionId(rivalId);

  const notice = () => {
    if (isSelf) return <p role="alert">{t(($) => $.compare.self)}</p>;
    if (rivalId === null) return null;
    if (isUnknown)
      return <p role="alert">{t(($) => $.errors.champion_not_found, { ns: 'translation' })}</p>;
    if (rival.error) {
      return <ErrorState code={errorCodeOf(rival.error)} onRetry={() => void rival.refetch()} />;
    }
    return rival.data ? null : <Spinner />;
  };

  return (
    <section className="pt-14">
      <h2 className="text-4xl">{t(($) => $.compare.title)}</h2>
      <p className="mt-3 mb-4 text-muted">{t(($) => $.compare.description)}</p>
      <SearchField
        label={t(($) => $.compare.search)}
        value=""
        maxLength={MAX_SEARCH_LENGTH}
        onSearch={setSearch}
      />
      <RivalResults search={search} championId={champion.id} />
      <div className="mt-4 flex flex-col items-start gap-3">
        {notice()}
        {versus !== null && (
          <Link to="." replace className="font-semibold underline">
            {t(($) => $.compare.remove)}
          </Link>
        )}
      </div>
      <div className="mt-6 grid items-start gap-10 md:grid-cols-2">
        <StatsRadar champion={champion} rival={rival.data ?? null} />
        <StatsTable champion={champion} rival={rival.data ?? null} />
      </div>
    </section>
  );
}
