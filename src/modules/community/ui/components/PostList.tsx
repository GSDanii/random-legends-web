import { useTranslation } from 'react-i18next';
import { usePosts } from '#/modules/community/hooks/use-posts';
import { LoadMore } from '#/shared/ui/LoadMore';
import { PostCard } from '#/modules/community/ui/components/PostCard';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';

interface PostListProps {
  readonly championId: string | null;
}

export function PostList({ championId }: PostListProps) {
  const { t } = useTranslation('community');
  const posts = usePosts(championId);

  if (!posts.items) {
    return posts.error ? (
      <ErrorState code={errorCodeOf(posts.error)} onRetry={posts.retry} />
    ) : (
      <Spinner />
    );
  }
  if (posts.items.length === 0 && !posts.hasMore) {
    return <p className="panel text-muted">{t(($) => $.list.empty)}</p>;
  }

  return (
    <>
      <ul className="flex flex-col gap-2">
        {posts.items.map((post) => (
          <li key={post.id}>
            <PostCard post={post} />
          </li>
        ))}
      </ul>
      {posts.hasMore && (
        <LoadMore
          error={posts.loadMoreFailed ? posts.error : null}
          isLoading={posts.isLoadingMore}
          onLoadMore={posts.loadMore}
        />
      )}
    </>
  );
}
