import { commentsKey } from '#/modules/community/hooks/query-keys';
import { useCursorPages } from '#/modules/community/hooks/use-cursor-pages';
import { getComments } from '#/modules/community/infra/community-repository';

export const useComments = (postId: string) =>
  useCursorPages(
    commentsKey(postId),
    async (cursor, signal) => await getComments(postId, cursor, signal),
  );
