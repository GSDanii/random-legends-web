import { skipToken, useQuery } from '@tanstack/react-query';
import { getFavouriteChampions } from '#/modules/champion/infra/champion-repository';
import { PRIVATE_KEY } from '#/shared/domain/private-key';
import { useSessionId } from '#/shared/hooks/use-session-id';

export const favouritesKey = (sessionId: string | null) =>
  [PRIVATE_KEY, sessionId, 'favourites'] as const;

export function useFavouriteChampions() {
  const sessionId = useSessionId();

  return useQuery({
    queryKey: favouritesKey(sessionId),
    queryFn:
      sessionId === null ? skipToken : async ({ signal }) => await getFavouriteChampions(signal),
  });
}
