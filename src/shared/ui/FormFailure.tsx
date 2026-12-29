import { useTranslation } from 'react-i18next';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { retryAfterOf } from '#/shared/domain/retry-after-of';

interface FormFailureProps {
  readonly error: Error;
}

export function FormFailure({ error }: FormFailureProps) {
  const { t } = useTranslation();
  const code = errorCodeOf(error);
  const wait = retryAfterOf(error);

  return (
    <p role="alert" className="font-semibold text-lose">
      {t(($) => $.errors[code])}
      {wait !== null && ` ${t(($) => $.common.retryAfter, { count: wait })}`}
    </p>
  );
}
