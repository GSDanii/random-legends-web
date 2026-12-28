import { isChampionTag, type ChampionTag } from '#/modules/champion/domain/champion';

export const CHAMPIONS_PER_PAGE = 24;
export const MAX_SEARCH_LENGTH = 50;

export interface ChampionFilters {
  readonly tag: ChampionTag | null;
  readonly search: string;
  readonly page: number;
}

// Invalid parameters are ignored, so a mistyped link still shows the catalog.
export function parseChampionFilters(params: URLSearchParams): ChampionFilters {
  const tag = params.get('tag') ?? '';
  const search = params.get('search') ?? '';
  const page = params.get('page') ?? '';

  return {
    tag: isChampionTag(tag) ? tag : null,
    search: search.length <= MAX_SEARCH_LENGTH ? search : '',
    page: /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1,
  };
}

export function toChampionQuery({ tag, search, page }: ChampionFilters): string {
  const params = new URLSearchParams();
  if (tag !== null) params.set('tag', tag);
  if (search !== '') params.set('search', search);
  if (page > 1) params.set('page', String(page));
  return params.toString();
}
