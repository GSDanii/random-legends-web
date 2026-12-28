import { useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import type { Cursor, CursorPage, PostComment } from '#/modules/community/domain/post';
import { commentsKey } from '#/modules/community/hooks/query-keys';
import { useCommentCount } from '#/modules/community/hooks/use-comment-count';
import { deleteComment } from '#/modules/community/infra/community-repository';
import { errorCodeOf } from '#/shared/domain/error-code-of';

type Pages = InfiniteData<CursorPage<PostComment>, Cursor>;

// Whoever deleted it first, it is gone, which is what was asked for.
async function remove(id: string): Promise<void> {
  try {
    await deleteComment(id);
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    const code = errorCodeOf(error);
    if (code !== 'comment_not_found' && code !== 'post_not_found') throw error;
  }
}

export function useDeleteComment(postId: string, onDeleted: (id: string) => void) {
  const queryClient = useQueryClient();
  const countComments = useCommentCount(postId);
  const queryKey = commentsKey(postId);
  const { mutate, isPending, error } = useMutation({
    mutationFn: remove,
    onSuccess: async (_result, id) => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<Pages>(
        queryKey,
        (data) =>
          data && {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              items: page.items.filter((comment) => comment.id !== id),
            })),
          },
      );
      onDeleted(id);
      await countComments(-1);
    },
    networkMode: 'always',
  });

  return { remove: mutate, isPending, error };
}
