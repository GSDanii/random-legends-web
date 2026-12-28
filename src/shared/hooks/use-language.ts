import { useTranslation } from 'react-i18next';
import { resolveLanguage, type Language } from '#/shared/domain/language';
import { storeLanguage } from '#/shared/infra/storage/language-storage';

export function useLanguage() {
  const { i18n } = useTranslation();

  const changeLanguage = (language: Language): void => {
    storeLanguage(language);
    void i18n.changeLanguage(language);
  };

  return {
    language: resolveLanguage(i18n.language, []),
    changeLanguage,
  };
}
