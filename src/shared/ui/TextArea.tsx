import type { ComponentPropsWithRef } from 'react';
import { Field } from './Field';

type TextAreaProps = Omit<
  ComponentPropsWithRef<'textarea'>,
  'className' | 'id' | 'aria-invalid' | 'aria-describedby'
> & {
  readonly label: string;
  readonly hint?: string;
  readonly error?: string | undefined;
};

export function TextArea({ label, hint, error, rows = 6, ...props }: TextAreaProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      {({ className, ...control }) => (
        <textarea {...control} rows={rows} className={`py-2 ${className}`} {...props} />
      )}
    </Field>
  );
}
