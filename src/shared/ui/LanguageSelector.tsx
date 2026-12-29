import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '#/shared/hooks/use-language';
import { isLanguage, LANGUAGES } from '#/shared/domain/language';

export function LanguageSelector() {
  const { t } = useTranslation();
  const { language, changeLanguage } = useLanguage();
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="sr-only">
        {t(($) => $.language.label)}
      </label>
      <select
        id={id}
        value={language}
        onChange={({ target }) => {
          if (isLanguage(target.value)) changeLanguage(target.value);
        }}
        className="min-h-11 cursor-pointer rounded-md bg-tint px-2 text-sm font-semibold text-on-tint hover:bg-tint-hover"
      >
        {LANGUAGES.map((option) => (
          <option key={option} value={option} lang={option}>
            {t(($) => $.language[option])}
          </option>
        ))}
      </select>
    </div>
  );
}
