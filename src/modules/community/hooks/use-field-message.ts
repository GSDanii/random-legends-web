import { useTranslation } from 'react-i18next';
import { isFieldProblem } from '#/modules/community/domain/forms';
import { isApiErrorCode } from '#/shared/domain/api-error-code';

// Form errors are stored as codes, so they follow a change of language.
export function useFieldMessage() {
  const { t } = useTranslation('community');
  const { t: tShared } = useTranslation();

  return (code: string | undefined): string | undefined => {
    if (code === undefined) return undefined;
    if (isFieldProblem(code)) return t(($) => $.problems[code]);
    return tShared(($) => $.errors[isApiErrorCode(code) ? code : 'unexpected']);
  };
}
