import { useInfiniteQuery, type InfiniteData, type QueryKey } from '@tanstack/react-query';
import type { Match } from '#/modules/player/domain/match';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { useRecheckAccount } from '#/modules/player/hooks/use-recheck-account';
import { uniqueById } from '#/shared/domain/unique-by-id';

const STALE_TIME = 5 * 60_000;

type PageReader = (page: number, signal: AbortSignal) => Promise<readonly Match[]>;

interface FeedPage {
  readonly matches: readonly Match[];
  readonly nextPage: number;
}

const matchesOf = ({ pages }: InfiniteData<FeedPage>): Match[] =>
  uniqueById(pages.flatMap(({ matches }) => matches));

// The API leaves out matches that cannot be shown, so an empty page only is the end when the next one is empty too.
async function readFeedPage(
  readPage: PageReader,
  page: number,
  signal: AbortSignal,
): Promise<FeedPage> {
  const matches = await readPage(page, signal);
  if (matches.length > 0) return { matches, nextPage: page + 1 };
  return { matches: await readPage(page + 1, signal), nextPage: page + 2 };
}

export function useMatchFeed(account: RiotAccount, queryKey: QueryKey, readPage: PageReader) {
  const recheck = useRecheckAccount(account);
  const query = useInfiniteQuery({
    queryKey,
    queryFn: async ({ pageParam, signal }) => await readFeedPage(readPage, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: ({ matches, nextPage }) => (matches.length === 0 ? undefined : nextPage),
    select: matchesOf,
    // Every page costs a call to Riot.
    staleTime: STALE_TIME,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const loadMore = async (): Promise<void> => {
    if (query.isFetchNextPageError && !(await recheck())) return;
    await query.fetchNextPage({ cancelRefetch: false });
  };

  const retry = async (): Promise<void> => {
    if (await recheck()) await query.refetch();
  };

  return {
    matches: query.data,
    error: query.error,
    hasMore: query.hasNextPage,
    isLoadingMore: query.isFetchingNextPage,
    loadMoreFailed: query.isFetchNextPageError,
    loadMore: (): void => {
      void loadMore();
    },
    retry: (): void => {
      void retry();
    },
  };
}

export type MatchFeed = ReturnType<typeof useMatchFeed>;
