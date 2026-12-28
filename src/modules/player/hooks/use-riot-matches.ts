import { useInfiniteQuery, type InfiniteData } from '@tanstack/react-query';
import type { Match, MatchType } from '#/modules/player/domain/match';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { matchesKey } from '#/modules/player/hooks/query-keys';
import { useRecheckAccount } from '#/modules/player/hooks/use-recheck-account';
import { getMatches } from '#/modules/player/infra/player-repository';
import { uniqueById } from '#/shared/domain/unique-by-id';
import { useSessionId } from '#/shared/hooks/use-session-id';

const STALE_TIME = 5 * 60_000;

const matchesOf = ({ pages }: InfiniteData<readonly Match[]>): Match[] => uniqueById(pages.flat());

export function useRiotMatches(account: RiotAccount, type: MatchType) {
  const sessionId = useSessionId();
  const recheck = useRecheckAccount(account);
  const query = useInfiniteQuery({
    queryKey: matchesKey(sessionId, account, type),
    queryFn: async ({ pageParam, signal }) => await getMatches(type, pageParam, signal),
    initialPageParam: 1,
    // A short page may not be the last one: only an empty page is.
    getNextPageParam: (lastPage, _pages, lastPageParam) =>
      lastPage.length === 0 ? undefined : lastPageParam + 1,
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
