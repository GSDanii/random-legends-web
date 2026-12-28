import type { i18n } from 'i18next';
import { buildEn } from '#/modules/build/i18n/en';
import { buildEs } from '#/modules/build/i18n/es';
import { championEn } from '#/modules/champion/i18n/en';
import { championEs } from '#/modules/champion/i18n/es';
import { createI18n } from '#/shared/i18n/create-i18n';

export const createAppI18n = async (): Promise<i18n> =>
  await createI18n({
    es: {
      champion: championEs,
      build: buildEs,
    },
    en: {
      champion: championEn,
      build: buildEn,
    },
  });
