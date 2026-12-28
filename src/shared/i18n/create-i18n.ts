import { createInstance, type i18n } from 'i18next';
import { initReactI18next } from 'react-i18next';
import { FALLBACK_LANGUAGE, resolveLanguage } from '#/shared/domain/language';
import { readStoredLanguage } from '#/shared/infra/storage/language-storage';
import { en } from './en';
import { es } from './es';

export async function createI18n(): Promise<i18n> {
  const instance = createInstance();

  instance.on('languageChanged', (language) => {
    document.documentElement.lang = language;
    document.title = instance.t(($) => $.app.title);
  });

  await instance.use(initReactI18next).init({
    resources: {
      es: { translation: es },
      en: { translation: en },
    },
    lng: resolveLanguage(readStoredLanguage(), navigator.languages),
    fallbackLng: FALLBACK_LANGUAGE,
    interpolation: { escapeValue: false },
  });

  return instance;
}
