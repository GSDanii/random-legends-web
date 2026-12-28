import type { Champion, ChampionSummary } from '#/modules/champion/domain/champion';
import type { ChampionPage, ChampionSearch } from '#/modules/champion/domain/champion-search';
import { httpClient } from '#/shared/infra/http/http-client';
import type { ChampionDto, ChampionPageDto, ChampionRotationDto } from './champion.dto';
import { toChampion } from './to-champion';

export async function searchChampions(
  { tag, search, page, pageSize }: ChampionSearch,
  signal: AbortSignal,
): Promise<ChampionPage> {
  const { data } = await httpClient.get<ChampionPageDto>('/champions', {
    params: {
      tag: tag ?? undefined,
      search: search === '' ? undefined : search,
      page,
      pageSize,
    },
    signal,
  });
  return { items: data.items, total: data.total };
}

export async function getChampion(id: string, signal: AbortSignal): Promise<Champion> {
  const { data } = await httpClient.get<ChampionDto>(`/champions/${id}`, { signal });
  return toChampion(data);
}

export async function getChampionRotation(
  signal: AbortSignal,
): Promise<readonly ChampionSummary[]> {
  const { data } = await httpClient.get<ChampionRotationDto>('/champion-rotation', { signal });
  return data.champions;
}
