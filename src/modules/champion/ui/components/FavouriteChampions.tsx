import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useFavouriteChampions } from '#/modules/champion/hooks/use-favourite-champions';
import { ChampionGrid } from '#/modules/champion/ui/components/ChampionGrid';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';

export function FavouriteChampions() {
  const { t } = useTranslation('champion');
  const { data, error, refetch } = useFavouriteChampions();

  if (!data) {
    return error ? (
      <ErrorState code={errorCodeOf(error)} onRetry={() => void refetch()} />
    ) : (
      <Spinner />
    );
  }
  if (data.length === 0) {
    return (
      <p>
        {t(($) => $.favourite.empty)}{' '}
        <Link to="/champions" className="font-semibold underline">
          {t(($) => $.detail.back)}
        </Link>
      </p>
    );
  }
  return <ChampionGrid champions={data} />;
}
