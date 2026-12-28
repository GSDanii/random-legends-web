import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { PostComment } from '#/modules/community/domain/post';
import { uniqueById } from '#/modules/community/domain/unique-by-id';
import { useComments } from '#/modules/community/hooks/use-comments';
import { CommentForm } from '#/modules/community/ui/components/CommentForm';
import { CommentItem } from '#/modules/community/ui/components/CommentItem';
import { LoadMore } from '#/modules/community/ui/components/LoadMore';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { withNext } from '#/shared/domain/with-next';
import { useSessionId } from '#/shared/hooks/use-session-id';
import { ButtonLink } from '#/shared/ui/ButtonLink';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';

interface CommentSectionProps {
  readonly postId: string;
  readonly count: number;
}

export function CommentSection({ postId, count }: CommentSectionProps) {
  const { t } = useTranslation('community');
  const sessionId = useSessionId();
  const comments = useComments(postId);
  // Written here and maybe on a page not loaded yet: the oldest come first.
  const [written, setWritten] = useState<readonly PostComment[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const headingId = useId();
  const loaded = comments.items ?? [];
  const loadedIds = new Set(loaded.map(({ id }) => id));
  const visible = uniqueById([...loaded, ...written.filter(({ id }) => !loadedIds.has(id))]);

  const forget = (id: string): void => {
    setWritten((current) => current.filter((comment) => comment.id !== id));
    // The deleted comment took the focus with it.
    heading.current?.focus();
  };

  const status = () => {
    if (!comments.items) {
      return comments.error ? (
        <ErrorState code={errorCodeOf(comments.error)} onRetry={comments.retry} />
      ) : (
        <Spinner />
      );
    }
    if (comments.hasMore) {
      return (
        <LoadMore
          error={comments.loadMoreFailed ? comments.error : null}
          isLoading={comments.isLoadingMore}
          onLoadMore={comments.loadMore}
        />
      );
    }
    return visible.length === 0 && <p className="py-4">{t(($) => $.comments.empty)}</p>;
  };

  return (
    <section aria-labelledby={headingId} className="mt-10">
      <h2 id={headingId} ref={heading} tabIndex={-1} className="mb-2 text-4xl">
        {t(($) => $.comments.title, { count })}
      </h2>
      <ul>
        {visible.map((comment) => (
          <CommentItem key={comment.id} postId={postId} comment={comment} onDeleted={forget} />
        ))}
      </ul>
      {status()}
      {sessionId === null ? (
        <div className="py-4">
          <ButtonLink to={withNext('/login', `/community/${postId}`)} variant="outline">
            {t(($) => $.comments.signIn)}
          </ButtonLink>
        </div>
      ) : (
        <CommentForm
          postId={postId}
          onAdded={(comment) => {
            setWritten((current) => [...current, comment]);
          }}
        />
      )}
    </section>
  );
}
