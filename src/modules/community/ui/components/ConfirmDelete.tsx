import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { Button } from '#/shared/ui/Button';

interface ConfirmDeleteProps {
  readonly isPending: boolean;
  readonly error: Error | null;
  readonly onConfirm: () => void;
}

export function ConfirmDelete({ isPending, error, onConfirm }: ConfirmDeleteProps) {
  const { t } = useTranslation('community');
  const { t: tShared } = useTranslation();
  const [isAsking, setAsking] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);

  // Rendered at once, so the focus can move to the button that replaces the pressed one.
  const ask = (asking: boolean): void => {
    flushSync(() => {
      setAsking(asking);
    });
    (asking ? cancel : trigger).current?.focus();
  };

  const className =
    'min-h-11 cursor-pointer border border-line px-4 text-sm font-semibold hover:border-fg aria-disabled:cursor-progress aria-disabled:opacity-60';

  return (
    <div className="flex flex-col items-start gap-2">
      {isAsking ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-semibold">{t(($) => $.confirm.question)}</p>
          <Button
            aria-disabled={isPending}
            onClick={() => {
              if (!isPending) onConfirm();
            }}
          >
            {t(($) => $.confirm.delete)}
          </Button>
          <button
            ref={cancel}
            type="button"
            className={className}
            onClick={() => {
              ask(false);
            }}
          >
            {t(($) => $.confirm.cancel)}
          </button>
        </div>
      ) : (
        <button
          ref={trigger}
          type="button"
          className={className}
          onClick={() => {
            ask(true);
          }}
        >
          {t(($) => $.confirm.delete)}
        </button>
      )}
      {error && (
        <p role="alert" className="font-semibold text-lose">
          {tShared(($) => $.errors[errorCodeOf(error)])}
        </p>
      )}
    </div>
  );
}
