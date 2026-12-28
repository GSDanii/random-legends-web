import { useState, type ComponentPropsWithRef } from 'react';
import { useTranslation } from 'react-i18next';
import { TextField } from '#/shared/ui/TextField';

interface PasswordFieldProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'className'> {
  readonly autoComplete: 'current-password' | 'new-password';
  readonly hint?: string;
  readonly error?: string | undefined;
}

export function PasswordField(props: PasswordFieldProps) {
  const { t } = useTranslation('auth');
  const [isVisible, setVisible] = useState(false);

  return (
    <TextField
      {...props}
      label={t(($) => $.fields.password)}
      type={isVisible ? 'text' : 'password'}
      autoCapitalize="none"
      spellCheck={false}
      action={
        <button
          type="button"
          onClick={() => {
            setVisible(!isVisible);
          }}
          aria-label={t(($) => (isVisible ? $.fields.hidePassword : $.fields.showPassword))}
          className="min-h-11 shrink-0 cursor-pointer rounded-md bg-tint px-3.5 text-sm font-semibold text-on-tint hover:bg-tint-hover"
        >
          {t(($) => (isVisible ? $.fields.hide : $.fields.show))}
        </button>
      }
    />
  );
}
