import { useCurrentUser } from '#/modules/auth/hooks/use-current-user';
import { canDelete } from '#/modules/community/domain/permissions';
import type { PostComment } from '#/modules/community/domain/post';
import { useDeleteComment } from '#/modules/community/hooks/use-delete-comment';
import { ConfirmDelete } from '#/modules/community/ui/components/ConfirmDelete';
import { PostDate } from '#/modules/community/ui/components/PostDate';

interface CommentItemProps {
  readonly postId: string;
  readonly comment: PostComment;
  readonly onDeleted: (id: string) => void;
}

export function CommentItem({ postId, comment, onDeleted }: CommentItemProps) {
  const { data: user } = useCurrentUser();
  const { remove, isPending, error } = useDeleteComment(postId, onDeleted);

  return (
    <li className="flex flex-col gap-2 border-t border-line py-4">
      <p className="flex flex-wrap gap-x-3 text-sm wrap-anywhere text-muted">
        <span className="font-bold text-fg">{comment.author.username}</span>
        <PostDate date={comment.createdAt} />
      </p>
      <p className="wrap-anywhere whitespace-pre-wrap">{comment.body}</p>
      {canDelete(user, comment.author) && (
        <ConfirmDelete
          isPending={isPending}
          error={error}
          onConfirm={() => {
            remove(comment.id);
          }}
        />
      )}
    </li>
  );
}
