import { useTranslation } from 'react-i18next';
import { ApiError } from '#/shared/domain/api-error';
import { errorCodeOf } from '#/shared/domain/error-code-of';

interface FormFailureProps {
  readonly error: Error;
}

export function FormFailure({ error }: FormFailureProps) {
  const { t } = useTranslation();
  const code = errorCodeOf(error);
  const wait = error instanceof ApiError ? error.retryAfterSeconds : null;

  return (
    <p role="alert" className="font-semibold text-lose">
      {t(($) => $.errors[code])}
      {code === 'too_many_requests' &&
        wait !== null &&
        ` ${t(($) => $.common.retryAfter, { count: wait })}`}
    </p>
  );
}
