import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { ChampionSearch } from '#/modules/champion/domain/champion-search';
import { searchChampions } from '#/modules/champion/infra/champion-repository';

export const useChampions = (search: ChampionSearch, enabled = true) =>
  useQuery({
    queryKey: ['champions', search],
    queryFn: async ({ signal }) => await searchChampions(search, signal),
    placeholderData: keepPreviousData,
    enabled,
  });
