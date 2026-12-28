import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Field } from './Field';

type TextFieldProps = Omit<
  ComponentPropsWithRef<'input'>,
  'className' | 'id' | 'aria-invalid' | 'aria-describedby'
> & {
  readonly label: string;
  readonly hint?: string;
  readonly error?: string | undefined;
  readonly action?: ReactNode;
};

export function TextField({ label, hint, error, action, ...props }: TextFieldProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      {({ className, ...control }) => (
        <div className="flex gap-1">
          <input {...control} className={`min-h-11 ${className}`} {...props} />
          {action}
        </div>
      )}
    </Field>
  );
}
