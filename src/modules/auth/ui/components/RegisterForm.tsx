import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { fieldOf } from '#/modules/auth/domain/field-of';
import { registrationSchema, type Registration } from '#/modules/auth/domain/forms';
import { useFieldMessage } from '#/modules/auth/hooks/use-field-message';
import { useRegister } from '#/modules/auth/hooks/use-register';
import { FormFailure } from '#/modules/auth/ui/components/FormFailure';
import { PasswordField } from '#/modules/auth/ui/components/PasswordField';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { Button } from '#/shared/ui/Button';
import { TextField } from '#/shared/ui/TextField';

interface RegisterFormProps {
  readonly onSignInFailed: () => void;
}

export function RegisterForm({ onSignInFailed }: RegisterFormProps) {
  const { t } = useTranslation('auth');
  const messageOf = useFieldMessage();
  const { signUp, isPending } = useRegister();
  const [failure, setFailure] = useState<Error | null>(null);
  const { register, handleSubmit, setError, formState } = useForm<Registration>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { email: '', username: '', password: '' },
  });
  const { errors } = formState;

  const showError = (error: Error): void => {
    const code = errorCodeOf(error);
    const field = fieldOf(code);
    if (field === null) setFailure(error);
    else setError(field, { message: code }, { shouldFocus: true });
  };

  const submit = handleSubmit((registration) => {
    setFailure(null);
    signUp(registration, { onSignInFailed, onError: showError });
  });

  return (
    // With "post", a password never ends up in the URL, even without JavaScript handling it.
    <form
      method="post"
      noValidate
      onSubmit={(event) => void submit(event)}
      className="flex flex-col gap-5"
    >
      <TextField
        label={t(($) => $.fields.email)}
        type="email"
        autoComplete="email"
        error={messageOf(errors.email?.message)}
        {...register('email')}
      />
      <TextField
        label={t(($) => $.fields.username)}
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        hint={t(($) => $.fields.usernameHint)}
        error={messageOf(errors.username?.message)}
        {...register('username')}
      />
      <PasswordField
        autoComplete="new-password"
        hint={t(($) => $.fields.passwordHint)}
        error={messageOf(errors.password?.message)}
        {...register('password')}
      />
      {failure && <FormFailure error={failure} />}
      <Button type="submit" disabled={isPending}>
        {t(($) => $.register.submit)}
      </Button>
    </form>
  );
}
