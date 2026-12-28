import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { fieldOf } from '#/modules/auth/domain/field-of';
import { loginSchema, type Credentials } from '#/modules/auth/domain/forms';
import { useFieldMessage } from '#/modules/auth/hooks/use-field-message';
import { useLogin } from '#/modules/auth/hooks/use-login';
import { FormFailure } from '#/modules/auth/ui/components/FormFailure';
import { PasswordField } from '#/modules/auth/ui/components/PasswordField';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { Button } from '#/shared/ui/Button';
import { TextField } from '#/shared/ui/TextField';

export function LoginForm() {
  const { t } = useTranslation('auth');
  const messageOf = useFieldMessage();
  const { signIn, isPending } = useLogin();
  const [failure, setFailure] = useState<Error | null>(null);
  const { register, handleSubmit, setError, formState } = useForm<Credentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  const { errors } = formState;

  const showError = (error: Error): void => {
    const code = errorCodeOf(error);
    const field = fieldOf(code);
    if (field === null || field === 'username') setFailure(error);
    else setError(field, { message: code }, { shouldFocus: true });
  };

  const submit = handleSubmit((credentials) => {
    setFailure(null);
    signIn(credentials, showError);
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
      <PasswordField
        autoComplete="current-password"
        error={messageOf(errors.password?.message)}
        {...register('password')}
      />
      {failure && <FormFailure error={failure} />}
      <Button type="submit" disabled={isPending}>
        {t(($) => $.login.submit)}
      </Button>
    </form>
  );
}
