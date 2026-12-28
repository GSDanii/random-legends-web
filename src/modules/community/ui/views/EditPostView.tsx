import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { useCurrentUser } from '#/modules/auth/hooks/use-current-user';
import { canEdit } from '#/modules/community/domain/permissions';
import { isPostId, type Post } from '#/modules/community/domain/post';
import { usePost } from '#/modules/community/hooks/use-post';
import { EditPostForm } from '#/modules/community/ui/components/EditPostForm';
import { PostNotFound } from '#/modules/community/ui/components/PostNotFound';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { useDocumentTitle } from '#/shared/hooks/use-document-title';
import { ButtonLink } from '#/shared/ui/ButtonLink';
import { Container } from '#/shared/ui/Container';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';

export function EditPostView() {
  const { t } = useTranslation('community');
  const { id = '' } = useParams();
  const post = usePost(id, { alwaysFresh: true });
  const user = useCurrentUser();
  // The post as it was when the form opened: later fetches must not touch what is being written.
  const [opened, setOpened] = useState<Post | null>(null);
  const isFresh = post.data && post.isFetchedAfterMount && !post.error;
  if (isFresh && opened?.id !== post.data.id) setOpened(post.data);
  const editing = opened?.id === id ? opened : null;
  const isGone = post.error !== null && errorCodeOf(post.error) === 'post_not_found';
  const isMissing = !isPostId(id) || (!editing && isGone);
  useDocumentTitle(isMissing ? null : t(($) => $.form.editTitle));

  if (isMissing) return <PostNotFound />;

  const content = () => {
    const error = (editing ? null : post.error) ?? (user.data ? null : user.error);
    if (error) {
      return (
        <ErrorState
          code={errorCodeOf(error)}
          onRetry={() => {
            void post.refetch();
            void user.refetch();
          }}
        />
      );
    }
    if (!editing || !user.data) return <Spinner />;
    if (!canEdit(user.data, editing.author)) {
      return (
        <div className="flex flex-col items-start gap-6">
          <p role="alert" className="text-lg">
            {t(($) => $.form.notAuthor)}
          </p>
          <ButtonLink to={`/community/${id}`}>{t(($) => $.form.viewPost)}</ButtonLink>
        </div>
      );
    }
    return <EditPostForm key={editing.id} post={editing} />;
  };

  return (
    <Container>
      <div className="mx-auto max-w-2xl">
        <h1 className="mt-4 mb-6 text-6xl">{t(($) => $.form.editTitle)}</h1>
        {content()}
      </div>
    </Container>
  );
}
