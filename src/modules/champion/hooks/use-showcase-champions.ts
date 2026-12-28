import { useState } from 'react';
import type { ChampionSummary } from '#/modules/champion/domain/champion';
import { useChampions } from '#/modules/champion/hooks/use-champions';

const POOL_SIZE = 100;

export function useCatalogSample(): readonly ChampionSummary[] {
  const { data } = useChampions({ tag: null, search: '', page: 1, pageSize: POOL_SIZE });
  return data?.items ?? [];
}

// Different on each visit, and the same while the page is on screen.
export function useShowcaseChampions(count: number, excludedId: string | null) {
  const [draws] = useState(() => Array.from({ length: count + 1 }, () => Math.random()));
  const pool = [...useCatalogSample()];

  return draws
    .flatMap((draw) => pool.splice(Math.floor(draw * pool.length), 1))
    .filter(({ id }) => id !== excludedId)
    .slice(0, count);
}
