import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '#/modules/auth/hooks/use-current-user';
import { canDelete, canEdit } from '#/modules/community/domain/permissions';
import type { Post } from '#/modules/community/domain/post';
import { useDeletePost } from '#/modules/community/hooks/use-delete-post';
import { ButtonLink } from '#/shared/ui/ButtonLink';
import { ConfirmAction } from '#/shared/ui/ConfirmAction';

interface PostActionsProps {
  readonly post: Post;
}

export function PostActions({ post }: PostActionsProps) {
  const { t } = useTranslation('community');
  const { data: user } = useCurrentUser();
  const { remove, isPending, error } = useDeletePost(post.id);

  if (!canDelete(user, post.author)) return null;

  return (
    <div className="mt-5 flex flex-wrap items-start gap-3">
      {canEdit(user, post.author) && (
        <ButtonLink to={`/community/${post.id}/edit`} variant="secondary">
          {t(($) => $.post.edit)}
        </ButtonLink>
      )}
      <ConfirmAction
        label={t(($) => $.confirm.delete)}
        isPending={isPending}
        error={error}
        onConfirm={remove}
      />
    </div>
  );
}
