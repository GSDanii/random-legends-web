import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { isPostId } from '#/modules/community/domain/post';
import { usePost } from '#/modules/community/hooks/use-post';
import { BuildSummary } from '#/modules/community/ui/components/BuildSummary';
import { CommentSection } from '#/modules/community/ui/components/CommentSection';
import { PostActions } from '#/modules/community/ui/components/PostActions';
import { PostDate } from '#/modules/community/ui/components/PostDate';
import { PostNotFound } from '#/modules/community/ui/components/PostNotFound';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { useDocumentTitle } from '#/shared/hooks/use-document-title';
import { Container } from '#/shared/ui/Container';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';

export function PostView() {
  const { t } = useTranslation('community');
  const { id = '' } = useParams();
  const { data: post, error, refetch } = usePost(id);
  useDocumentTitle(post?.title ?? null);
  const isGone = error !== null && errorCodeOf(error) === 'post_not_found';

  if (!isPostId(id) || (!post && isGone)) return <PostNotFound />;
  if (!post) {
    return (
      <Container>
        {error ? (
          <ErrorState code={errorCodeOf(error)} onRetry={() => void refetch()} />
        ) : (
          <Spinner />
        )}
      </Container>
    );
  }

  return (
    <Container>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        {/* The page stays, so that a comment being written is not lost. */}
        {isGone && (
          <p role="alert" className="rounded-lg border border-lose bg-panel p-4">
            {t(($) => $.post.gone)}
          </p>
        )}
        <div className="panel nav:p-6">
          <article>
            <h1 className="wrap-anywhere">{post.title}</h1>
            <p className="mt-2 flex flex-wrap gap-x-3 text-sm wrap-anywhere text-muted">
              <span>
                {t(($) => $.post.by)} {post.author.username}
              </span>
              <PostDate date={post.createdAt} />
              {post.updatedAt.getTime() !== post.createdAt.getTime() && (
                <span>{t(($) => $.post.edited)}</span>
              )}
            </p>
            {post.build && (
              <section aria-label={t(($) => $.post.build)} className="mt-5">
                <BuildSummary build={post.build} linksToChampion />
              </section>
            )}
            <p className="mt-5 text-base wrap-anywhere whitespace-pre-wrap">{post.body}</p>
          </article>
          <PostActions key={post.id} post={post} />
        </div>
        {/* The key forgets the comments written in another post. */}
        <CommentSection key={`comments-${post.id}`} postId={post.id} count={post.commentCount} />
      </div>
    </Container>
  );
}
