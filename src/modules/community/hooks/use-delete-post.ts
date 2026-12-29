import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { commentsKey, postKey, POSTS_KEY } from '#/modules/community/hooks/query-keys';
import { deletePost } from '#/modules/community/infra/community-repository';
import { errorCodeOf } from '#/shared/domain/error-code-of';

// Whoever deleted it first, it is gone, which is what was asked for.
async function remove(id: string): Promise<void> {
  try {
    await deletePost(id);
  } catch (error) {
    if (!(error instanceof Error) || errorCodeOf(error) !== 'post_not_found') throw error;
  }
}

export function useDeletePost(id: string) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { mutate, isPending, error } = useMutation({
    mutationFn: async () => {
      await remove(id);
    },
    onSuccess: async () => {
      // Leaving first: a page still showing the post would ask for it again.
      await navigate('/community', { replace: true });
      queryClient.removeQueries({ queryKey: postKey(id) });
      queryClient.removeQueries({ queryKey: commentsKey(id) });
      await queryClient.invalidateQueries({ queryKey: [POSTS_KEY] });
    },
    networkMode: 'always',
  });

  return {
    remove: (): void => {
      mutate();
    },
    isPending,
    error,
  };
}
