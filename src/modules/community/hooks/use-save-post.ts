import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { PostInput } from '#/modules/community/domain/post';
import { postKey, POSTS_KEY } from '#/modules/community/hooks/query-keys';
import { discardBuildDraft } from '#/modules/community/infra/build-draft-store';
import { createPost, updatePost } from '#/modules/community/infra/community-repository';

// Without an id the post is new.
export function useSavePost(id: string | null) {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: async (post: PostInput): Promise<string> => {
      if (id === null) return await createPost(post);
      await updatePost(id, post);
      return id;
    },
    onSuccess: async (savedId) => {
      await queryClient.invalidateQueries({ queryKey: postKey(savedId) });
      await queryClient.invalidateQueries({ queryKey: [POSTS_KEY] });
      if (id === null) discardBuildDraft();
    },
    networkMode: 'always',
  });

  return {
    save: (
      post: PostInput,
      callbacks: { onSuccess: (id: string) => void; onError: (error: Error) => void },
    ): void => {
      mutate(post, callbacks);
    },
    isPending,
  };
}
