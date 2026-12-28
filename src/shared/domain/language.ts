export const LANGUAGES = ['es', 'en'] as const;

export type Language = (typeof LANGUAGES)[number];

export const FALLBACK_LANGUAGE: Language = 'en';

export const isLanguage = (value: string): value is Language =>
  LANGUAGES.some((language) => language === value);

export function resolveLanguage(stored: string | null, preferred: readonly string[]): Language {
  const candidates = [stored ?? '', ...preferred.map((tag) => tag.split('-')[0] ?? '')];
  return candidates.find(isLanguage) ?? FALLBACK_LANGUAGE;
}
