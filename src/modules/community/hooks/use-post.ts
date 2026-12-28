import { skipToken, useQuery } from '@tanstack/react-query';
import { isPostId } from '#/modules/community/domain/post';
import { postKey } from '#/modules/community/hooks/query-keys';
import { getPost } from '#/modules/community/infra/community-repository';

export const usePost = (id: string, { alwaysFresh = false } = {}) =>
  useQuery({
    queryKey: postKey(id),
    queryFn: isPostId(id) ? async ({ signal }) => await getPost(id, signal) : skipToken,
    refetchOnMount: alwaysFresh ? 'always' : true,
  });
