import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { getRandomBuild } from '#/modules/build/infra/build-repository';
import type { ChampionTag } from '#/modules/champion/domain/champion';

export function useRandomBuild(tag: ChampionTag | null) {
  const queryClient = useQueryClient();
  const queryKey = ['random-build', tag];
  const { data, error, isFetching, refetch } = useQuery({
    queryKey,
    queryFn: async ({ signal }) => await getRandomBuild(tag, signal),
    // The build only changes when it is asked for, also after leaving the page.
    staleTime: Infinity,
    gcTime: Infinity,
    // A failed draw leaves the query invalidated, which would draw again on the next visit.
    refetchOnMount: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });
  // The build on screen stays while another one is drawn, and if that draw fails.
  const [lastBuild, setLastBuild] = useState(data);
  if (data && data !== lastBuild) setLastBuild(data);

  return {
    build: data ?? lastBuild,
    error,
    isDrawing: isFetching,
    draw: (): void => {
      // A second press while drawing joins the request already in flight.
      void refetch({ cancelRefetch: false });
    },
    // For leaving the page: a draw started here would be cancelled, so the next one asks for it.
    discard: (): void => {
      queryClient.removeQueries({ queryKey, exact: true });
    },
  };
}
