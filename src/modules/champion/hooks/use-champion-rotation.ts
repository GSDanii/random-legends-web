import { useQuery } from '@tanstack/react-query';
import { getChampionRotation } from '#/modules/champion/infra/champion-repository';

export const useChampionRotation = () =>
  useQuery({
    queryKey: ['champion-rotation'],
    queryFn: async ({ signal }) => await getChampionRotation(signal),
    // It changes once a week and the API limits how often it can be asked.
    staleTime: 3_600_000,
    gcTime: 3_600_000,
  });
