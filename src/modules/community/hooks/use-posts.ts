import { postsKey } from '#/modules/community/hooks/query-keys';
import { useCursorPages } from '#/modules/community/hooks/use-cursor-pages';
import { getPosts } from '#/modules/community/infra/community-repository';

export const usePosts = (championId: string | null) =>
  useCursorPages(
    postsKey(championId),
    async (cursor, signal) => await getPosts(championId, cursor, signal),
  );
