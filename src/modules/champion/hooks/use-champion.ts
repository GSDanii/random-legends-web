import { skipToken, useQuery } from '@tanstack/react-query';
import { isChampionId } from '#/modules/champion/domain/champion';
import { getChampion } from '#/modules/champion/infra/champion-repository';

export const useChampion = (id: string | null) =>
  useQuery({
    queryKey: ['champion', id],
    queryFn:
      id !== null && isChampionId(id)
        ? async ({ signal }) => await getChampion(id, signal)
        : skipToken,
  });
