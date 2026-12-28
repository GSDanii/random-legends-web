import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';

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
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ');

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <div className="flex gap-1">
        <input
          id={id}
          aria-invalid={error !== undefined}
          aria-describedby={describedBy || undefined}
          className="min-h-11 w-full min-w-0 border border-line bg-panel px-3 aria-invalid:border-lose"
          {...props}
        />
        {action}
      </div>
      {hint && (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm font-semibold text-lose">
          {error}
        </p>
      )}
    </div>
  );
}
