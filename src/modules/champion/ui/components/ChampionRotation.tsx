import { useTranslation } from 'react-i18next';
import { useChampionRotation } from '#/modules/champion/hooks/use-champion-rotation';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';
import { ChampionGrid } from './ChampionGrid';

export function ChampionRotation() {
  const { t } = useTranslation('champion');
  const { data, error, refetch } = useChampionRotation();

  const content = () => {
    if (data) {
      return data.length === 0 ? (
        <p className="text-muted">{t(($) => $.rotation.empty)}</p>
      ) : (
        <ChampionGrid champions={data} />
      );
    }
    if (error) return <ErrorState code={errorCodeOf(error)} onRetry={() => void refetch()} />;
    return <Spinner />;
  };

  return (
    <section className="pt-14">
      <h2 className="mb-6 text-4xl">{t(($) => $.rotation.title)}</h2>
      {content()}
    </section>
  );
}
