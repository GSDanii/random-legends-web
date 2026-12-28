import { useIsMutating, useMutation, useQueryClient } from '@tanstack/react-query';
import type { ChampionSummary } from '#/modules/champion/domain/champion';
import { favouritesKey } from '#/modules/champion/hooks/use-favourite-champions';
import {
  addFavouriteChampion,
  removeFavouriteChampion,
} from '#/modules/champion/infra/champion-repository';
import { PRIVATE_KEY } from '#/shared/domain/private-key';
import { useSessionId } from '#/shared/hooks/use-session-id';

interface Change {
  readonly champion: ChampionSummary;
  readonly isFavourite: boolean;
}

type Favourites = readonly ChampionSummary[];

async function save({ champion, isFavourite }: Change): Promise<void> {
  if (isFavourite) await addFavouriteChampion(champion.id);
  else await removeFavouriteChampion(champion.id);
}

export function useToggleFavourite(championId: string) {
  const queryClient = useQueryClient();
  const sessionId = useSessionId();
  const queryKey = favouritesKey(sessionId);
  const mutationKey = [PRIVATE_KEY, sessionId, 'favourite', championId];
  // Counts the requests of earlier visits to this champion too.
  const isPending = useIsMutating({ mutationKey }) > 0;

  const { mutate, error } = useMutation({
    mutationKey,
    mutationFn: save,
    networkMode: 'always',
    onMutate: async ({ champion, isFavourite }: Change) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Favourites>(queryKey);
      // The updaters never create the query: it is gone if the session has closed.
      queryClient.setQueryData<Favourites>(queryKey, (current) => {
        if (!current) return current;
        const others = current.filter(({ id }) => id !== champion.id);
        return isFavourite ? [champion, ...others] : others;
      });
      return { queryKey, previous };
    },
    onError: (_error, _change, context) => {
      if (!context) return;
      queryClient.setQueryData<Favourites>(
        context.queryKey,
        (current) => current && context.previous,
      );
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey });
    },
  });

  return {
    toggle: (champion: ChampionSummary, isFavourite: boolean): void => {
      mutate({ champion, isFavourite });
    },
    isPending,
    error,
  };
}
