import { useChampion } from '#/modules/champion/hooks/use-champion';

export const useChampionArt = (id: string | null): string | undefined =>
  useChampion(id).data?.skins[0]?.splashUrl;
