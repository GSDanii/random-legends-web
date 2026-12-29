import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  BODY_LENGTH,
  postSchema,
  TITLE_LENGTH,
  type PostText,
} from '#/modules/community/domain/forms';
import type { PostBuild } from '#/modules/community/domain/post';
import { useFieldMessage } from '#/modules/community/hooks/use-field-message';
import { useSavePost } from '#/modules/community/hooks/use-save-post';
import { BuildSummary } from '#/modules/community/ui/components/BuildSummary';
import { countCharacters } from '#/shared/domain/count-characters';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { Button } from '#/shared/ui/Button';
import { FormFailure } from '#/shared/ui/FormFailure';
import { TextArea } from '#/shared/ui/TextArea';
import { TextField } from '#/shared/ui/TextField';

interface PostFormProps {
  // Null for a new post.
  readonly postId: string | null;
  readonly defaultValues: PostText;
  readonly build: PostBuild | null;
  readonly noBuildNote: string;
  readonly submitLabel: string;
  readonly onRemoveBuild: () => void;
  readonly onSaved: (id: string) => void;
}

export function PostForm({
  postId,
  defaultValues,
  build,
  noBuildNote,
  submitLabel,
  onRemoveBuild,
  onSaved,
}: PostFormProps) {
  const { t } = useTranslation('community');
  const { t: tShared } = useTranslation();
  const messageOf = useFieldMessage();
  const { save, isPending } = useSavePost(postId);
  const [failure, setFailure] = useState<Error | null>(null);
  const [buildFailure, setBuildFailure] = useState<Error | null>(null);
  const buildSection = useRef<HTMLFieldSetElement>(null);
  const { register, handleSubmit, setError, control, formState } = useForm<PostText>({
    resolver: zodResolver(postSchema),
    defaultValues,
  });
  const [title, body] = useWatch({ control, name: ['title', 'body'] });
  const { errors } = formState;

  const counter = (value: string, max: number): string =>
    t(($) => $.form.counter, { count: countCharacters(value.trim()), max });

  const showError = (error: Error): void => {
    const code = errorCodeOf(error);
    switch (code) {
      case 'invalid_post_title':
        setError('title', { message: code }, { shouldFocus: true });
        break;
      case 'invalid_post_body':
        setError('body', { message: code }, { shouldFocus: true });
        break;
      case 'invalid_build':
      case 'unknown_champion':
      case 'unknown_item':
        setBuildFailure(error);
        break;
      default:
        setFailure(error);
    }
  };

  const removeBuild = (): void => {
    setBuildFailure(null);
    onRemoveBuild();
    // The pressed button is gone with the build.
    buildSection.current?.focus();
  };

  const submit = handleSubmit((text) => {
    if (isPending) return;
    setFailure(null);
    setBuildFailure(null);
    save(
      {
        ...text,
        build: build && {
          championId: build.champion.id,
          itemIds: build.items.map(({ id }) => id),
        },
      },
      { onSuccess: onSaved, onError: showError },
    );
  });

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
      <TextField
        label={t(($) => $.form.title)}
        autoComplete="off"
        hint={counter(title, TITLE_LENGTH.max)}
        error={messageOf(errors.title?.message)}
        {...register('title')}
      />
      <TextArea
        label={t(($) => $.form.body)}
        rows={10}
        hint={counter(body, BODY_LENGTH.max)}
        error={messageOf(errors.body?.message)}
        {...register('body')}
      />
      <fieldset
        ref={buildSection}
        tabIndex={-1}
        className="flex min-w-0 flex-col items-start gap-3"
      >
        <legend className="mb-1 text-sm font-semibold">{t(($) => $.form.build)}</legend>
        {build ? (
          <>
            <div className="self-stretch">
              <BuildSummary build={build} />
            </div>
            <Button variant="secondary" onClick={removeBuild}>
              {t(($) => $.form.removeBuild)}
            </Button>
          </>
        ) : (
          <p className="text-muted">{noBuildNote}</p>
        )}
        {buildFailure && (
          <p role="alert" className="font-semibold text-lose">
            {tShared(($) => $.errors[errorCodeOf(buildFailure)])}
          </p>
        )}
      </fieldset>
      {failure && <FormFailure error={failure} />}
      <Button type="submit" disabled={isPending}>
        {submitLabel}
      </Button>
    </form>
  );
}
