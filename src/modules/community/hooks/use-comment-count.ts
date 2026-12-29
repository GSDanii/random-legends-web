import { useQueryClient } from '@tanstack/react-query';
import type { Post } from '#/modules/community/domain/post';
import { commentsKey, postKey, POSTS_KEY } from '#/modules/community/hooks/query-keys';

export function useCommentCount(postId: string) {
  const queryClient = useQueryClient();

  return async (change: number): Promise<void> => {
    queryClient.setQueryData<Post>(
      postKey(postId),
      (post) => post && { ...post, commentCount: post.commentCount + change },
    );
    // Asked for again on the next visit: this one already shows the change.
    await queryClient.invalidateQueries({ queryKey: commentsKey(postId), refetchType: 'none' });
    await queryClient.invalidateQueries({ queryKey: [POSTS_KEY] });
  };
}
