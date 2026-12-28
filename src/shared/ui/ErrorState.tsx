import { useTranslation } from 'react-i18next';
import type { ApiErrorCode } from '#/shared/domain/api-error-code';
import { Button } from './Button';

interface ErrorStateProps {
  readonly code: ApiErrorCode;
  readonly onRetry: () => void;
  readonly retryLabel?: string;
  readonly retryAfterSeconds?: number | null;
}

export function ErrorState({
  code,
  onRetry,
  retryLabel,
  retryAfterSeconds = null,
}: ErrorStateProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-start gap-3 panel">
      <p role="alert" className="text-base">
        {t(($) => $.errors[code])}
        {retryAfterSeconds !== null &&
          ` ${t(($) => $.common.retryAfter, { count: retryAfterSeconds })}`}
      </p>
      <Button onClick={onRetry}>{retryLabel ?? t(($) => $.common.retry)}</Button>
    </div>
  );
}
