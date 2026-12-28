import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '#/modules/auth/hooks/use-current-user';
import { canDelete, canEdit } from '#/modules/community/domain/permissions';
import type { Post } from '#/modules/community/domain/post';
import { useDeletePost } from '#/modules/community/hooks/use-delete-post';
import { ConfirmDelete } from '#/modules/community/ui/components/ConfirmDelete';
import { ButtonLink } from '#/shared/ui/ButtonLink';

interface PostActionsProps {
  readonly post: Post;
}

export function PostActions({ post }: PostActionsProps) {
  const { t } = useTranslation('community');
  const { data: user } = useCurrentUser();
  const { remove, isPending, error } = useDeletePost(post.id);

  if (!canDelete(user, post.author)) return null;

  return (
    <div className="mt-6 flex flex-wrap items-start gap-4">
      {canEdit(user, post.author) && (
        <ButtonLink to={`/community/${post.id}/edit`} variant="outline">
          {t(($) => $.post.edit)}
        </ButtonLink>
      )}
      <ConfirmDelete isPending={isPending} error={error} onConfirm={remove} />
    </div>
  );
}
