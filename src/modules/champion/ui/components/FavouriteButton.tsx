import { useTranslation } from 'react-i18next';
import type { ChampionSummary } from '#/modules/champion/domain/champion';
import { useFavouriteChampions } from '#/modules/champion/hooks/use-favourite-champions';
import { useToggleFavourite } from '#/modules/champion/hooks/use-toggle-favourite';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { withNext } from '#/shared/domain/with-next';
import { useSessionId } from '#/shared/hooks/use-session-id';
import { Button } from '#/shared/ui/Button';
import { ButtonLink } from '#/shared/ui/ButtonLink';
import { ErrorState } from '#/shared/ui/ErrorState';

interface FavouriteButtonProps {
  readonly champion: ChampionSummary;
}

export function FavouriteButton({ champion }: FavouriteButtonProps) {
  const { t } = useTranslation('champion');
  const { t: tShared } = useTranslation();
  const sessionId = useSessionId();
  const favourites = useFavouriteChampions();
  const { toggle, isPending, error } = useToggleFavourite(champion.id);

  if (sessionId === null) {
    return (
      <ButtonLink to={withNext('/login', `/champions/${champion.id}`)} variant="secondary">
        {t(($) => $.favourite.signIn)}
      </ButtonLink>
    );
  }
  if (!favourites.data && favourites.error) {
    return (
      <ErrorState code={errorCodeOf(favourites.error)} onRetry={() => void favourites.refetch()} />
    );
  }

  // Undefined while loading: the button does not claim either state.
  const isFavourite = favourites.data?.some(({ id }) => id === champion.id);
  const isBusy = isFavourite === undefined || isPending;

  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        variant={isFavourite ? 'primary' : 'secondary'}
        aria-pressed={isFavourite}
        aria-disabled={isBusy}
        onClick={() => {
          if (!isBusy) toggle(champion, !isFavourite);
        }}
      >
        <span aria-hidden="true" className="text-base leading-none">
          {isFavourite ? '★' : '☆'}
        </span>
        {t(($) => $.favourite.label)}
      </Button>
      {error && (
        <p role="alert" className="font-semibold text-lose">
          {t(($) => $.favourite.failed)} {tShared(($) => $.errors[errorCodeOf(error)])}
        </p>
      )}
    </div>
  );
}
