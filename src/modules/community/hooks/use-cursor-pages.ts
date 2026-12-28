import { useInfiniteQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import type { Cursor, CursorPage } from '#/modules/community/domain/post';
import { uniqueById } from '#/modules/community/domain/unique-by-id';
import { errorCodeOf } from '#/shared/domain/error-code-of';

const firstPage = (): Cursor => null;

const itemsOf = <Item extends { readonly id: string }>({
  pages,
}: InfiniteData<CursorPage<Item>>): Item[] => uniqueById(pages.flatMap(({ items }) => items));

export function useCursorPages<Item extends { readonly id: string }>(
  queryKey: readonly (string | object)[],
  fetchPage: (cursor: Cursor, signal: AbortSignal) => Promise<CursorPage<Item>>,
) {
  const queryClient = useQueryClient();
  const query = useInfiniteQuery({
    queryKey,
    queryFn: async ({ pageParam, signal }) => await fetchPage(pageParam, signal),
    initialPageParam: firstPage(),
    getNextPageParam: ({ nextCursor }) => nextCursor,
    select: itemsOf<Item>,
  });

  const loadMore = async (): Promise<void> => {
    const { error } = await query.fetchNextPage({ cancelRefetch: false });
    // The API no longer accepts where we were: start over.
    if (error && errorCodeOf(error) === 'invalid_cursor') {
      await queryClient.resetQueries({ queryKey, exact: true });
    }
  };

  return {
    items: query.data,
    error: query.error,
    hasMore: query.hasNextPage,
    isLoadingMore: query.isFetchingNextPage,
    loadMoreFailed: query.isFetchNextPageError,
    loadMore: (): void => {
      void loadMore();
    },
    retry: (): void => {
      void query.refetch();
    },
  };
}
