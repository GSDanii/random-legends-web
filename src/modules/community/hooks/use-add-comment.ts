import { useMutation } from '@tanstack/react-query';
import { useCommentCount } from '#/modules/community/hooks/use-comment-count';
import { createComment } from '#/modules/community/infra/community-repository';

export function useAddComment(postId: string) {
  const countComments = useCommentCount(postId);
  const { mutate, isPending, error, reset } = useMutation({
    mutationFn: async (body: string) => await createComment(postId, body),
    onSuccess: async () => {
      await countComments(1);
    },
    networkMode: 'always',
  });

  return {
    add: (body: string, onAdded: (id: string) => void): void => {
      mutate(body, { onSuccess: onAdded });
    },
    isPending,
    error,
    forgetError: reset,
  };
}
