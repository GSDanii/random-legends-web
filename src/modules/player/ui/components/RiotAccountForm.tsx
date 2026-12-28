import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  riotAccountSchema,
  type RiotAccountFields,
  type RiotAccountValues,
} from '#/modules/player/domain/forms';
import { PLATFORMS, type RiotAccount } from '#/modules/player/domain/riot-account';
import { useFieldMessage } from '#/modules/player/hooks/use-field-message';
import { useLinkRiotAccount } from '#/modules/player/hooks/use-link-riot-account';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { Button } from '#/shared/ui/Button';
import { Field } from '#/shared/ui/Field';
import { FormFailure } from '#/shared/ui/FormFailure';
import { TextField } from '#/shared/ui/TextField';

interface RiotAccountFormProps {
  // The account being replaced, if there is one.
  readonly account?: RiotAccount;
  readonly onLinked: () => void;
  readonly onCancel?: () => void;
}

export function RiotAccountForm({ account, onLinked, onCancel }: RiotAccountFormProps) {
  const { t } = useTranslation('player');
  const { t: tShared } = useTranslation();
  const messageOf = useFieldMessage();
  const { link, isPending } = useLinkRiotAccount(onLinked);
  const [failure, setFailure] = useState<Error | null>(null);
  const { register, handleSubmit, setError, setFocus, formState } = useForm<
    RiotAccountFields,
    object,
    RiotAccountValues
  >({
    resolver: zodResolver(riotAccountSchema),
    defaultValues: {
      riotId: account ? `${account.gameName}#${account.tagLine}` : '',
      platform: account?.platform ?? 'euw1',
    },
  });
  const isChange = account !== undefined;

  // Opened by a button that is no longer there.
  useEffect(() => {
    if (isChange) setFocus('riotId');
  }, [isChange, setFocus]);

  const showError = (error: Error): void => {
    const code = errorCodeOf(error);
    if (code === 'invalid_riot_id' || code === 'player_not_found') {
      setError('riotId', { message: code }, { shouldFocus: true });
    } else setFailure(error);
  };

  const submit = handleSubmit(({ riotId, platform }) => {
    if (isPending) return;
    setFailure(null);
    link({ ...riotId, platform }, showError);
  });

  return (
    <form
      noValidate
      onSubmit={(event) => void submit(event)}
      className="flex max-w-sm flex-col gap-4"
    >
      <TextField
        label={t(($) => $.account.riotId)}
        hint={t(($) => $.account.riotIdHint)}
        autoComplete="off"
        spellCheck={false}
        error={messageOf(formState.errors.riotId?.message)}
        {...register('riotId')}
      />
      <Field label={t(($) => $.account.region)}>
        {({ className, ...control }) => (
          <select {...control} className={`min-h-11 ${className}`} {...register('platform')}>
            {PLATFORMS.map((platform) => (
              <option key={platform} value={platform}>
                {t(($) => $.platforms[platform])}
              </option>
            ))}
          </select>
        )}
      </Field>
      {failure && <FormFailure error={failure} />}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" aria-disabled={isPending}>
          {isChange ? t(($) => $.account.save) : t(($) => $.account.link)}
        </Button>
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>
            {tShared(($) => $.common.cancel)}
          </Button>
        )}
      </div>
    </form>
  );
}
