import type { Language } from '#/shared/domain/language';

const KEY = 'random-legends.language';

// localStorage throws when the browser blocks it; the choice is then simply not remembered.
export function readStoredLanguage(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function storeLanguage(language: Language): void {
  try {
    window.localStorage.setItem(KEY, language);
  } catch {
    return;
  }
}
