import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '#/modules/auth/hooks/use-current-user';
import { COMMENT_LENGTH, commentSchema, type CommentText } from '#/modules/community/domain/forms';
import type { PostComment } from '#/modules/community/domain/post';
import { useAddComment } from '#/modules/community/hooks/use-add-comment';
import { useFieldMessage } from '#/modules/community/hooks/use-field-message';
import { countCharacters } from '#/shared/domain/count-characters';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { Button } from '#/shared/ui/Button';
import { ErrorState } from '#/shared/ui/ErrorState';
import { FormFailure } from '#/shared/ui/FormFailure';
import { Spinner } from '#/shared/ui/Spinner';
import { TextArea } from '#/shared/ui/TextArea';

interface CommentFormProps {
  readonly postId: string;
  readonly onAdded: (comment: PostComment) => void;
}

export function CommentForm({ postId, onAdded }: CommentFormProps) {
  const { t } = useTranslation('community');
  const messageOf = useFieldMessage();
  const { data: user, error: userError, refetch } = useCurrentUser();
  const { add, isPending, error, forgetError } = useAddComment(postId);
  const { register, handleSubmit, reset, control, formState } = useForm<CommentText>({
    resolver: zodResolver(commentSchema),
    defaultValues: { body: '' },
  });
  const value = useWatch({ control, name: 'body' });

  // The new comment is shown with the name of its author.
  if (!user) {
    return userError ? (
      <ErrorState code={errorCodeOf(userError)} onRetry={() => void refetch()} />
    ) : (
      <Spinner />
    );
  }

  const code = error && errorCodeOf(error);
  const isPostGone = code === 'post_not_found' || code === 'conflict';
  const isFieldError = code === 'invalid_comment_body';

  const submit = handleSubmit(({ body }) => {
    if (isPending) return;
    forgetError();
    add(body, (id) => {
      reset();
      onAdded({
        id,
        author: { id: user.id, username: user.username },
        body,
        createdAt: new Date(),
      });
    });
  });

  return (
    <form
      noValidate
      onSubmit={(event) => void submit(event)}
      className="flex flex-col gap-3 border-t border-line pt-4"
    >
      <TextArea
        label={t(($) => $.comments.field)}
        rows={4}
        readOnly={isPending}
        hint={t(($) => $.form.counter, {
          count: countCharacters(value.trim()),
          max: COMMENT_LENGTH.max,
        })}
        error={messageOf(formState.errors.body?.message ?? (isFieldError ? code : undefined))}
        {...register('body')}
      />
      {isPostGone && (
        <p role="alert" className="font-semibold text-lose">
          {t(($) => $.comments.postGone)}
        </p>
      )}
      {error && !isPostGone && !isFieldError && <FormFailure error={error} />}
      <div>
        <Button type="submit" disabled={isPending}>
          {t(($) => $.comments.submit)}
        </Button>
      </div>
    </form>
  );
}
