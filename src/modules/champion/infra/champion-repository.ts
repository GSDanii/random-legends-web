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

const FAVOURITES = '/users/me/favourite-champions';
const FAVOURITES_PER_PAGE = 100;

export async function getFavouriteChampions(
  signal: AbortSignal,
): Promise<readonly ChampionSummary[]> {
  const favourites: ChampionSummary[] = [];

  for (let page = 1; ; page += 1) {
    const { data } = await httpClient.get<ChampionPageDto>(FAVOURITES, {
      params: { page, pageSize: FAVOURITES_PER_PAGE },
      signal,
    });
    favourites.push(...data.items);
    if (data.items.length === 0 || favourites.length >= data.total) return favourites;
  }
}

export async function addFavouriteChampion(id: string): Promise<void> {
  await httpClient.put(`${FAVOURITES}/${id}`);
}

export async function removeFavouriteChampion(id: string): Promise<void> {
  await httpClient.delete(`${FAVOURITES}/${id}`);
}
