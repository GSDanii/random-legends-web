import { useTranslation } from 'react-i18next';
import type { ApiErrorCode } from '#/shared/domain/api-error-code';
import { Button } from './Button';

interface ErrorStateProps {
  readonly code: ApiErrorCode;
  readonly onRetry: () => void;
  readonly retryLabel?: string;
}

export function ErrorState({ code, onRetry, retryLabel }: ErrorStateProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-start gap-4 py-6">
      <p role="alert" className="text-lg">
        {t(($) => $.errors[code])}
      </p>
      <Button onClick={onRetry}>{retryLabel ?? t(($) => $.common.retry)}</Button>
    </div>
  );
}
