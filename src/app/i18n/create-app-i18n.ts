import type { i18n } from 'i18next';
import { authEn } from '#/modules/auth/i18n/en';
import { authEs } from '#/modules/auth/i18n/es';
import { buildEn } from '#/modules/build/i18n/en';
import { buildEs } from '#/modules/build/i18n/es';
import { championEn } from '#/modules/champion/i18n/en';
import { championEs } from '#/modules/champion/i18n/es';
import { communityEn } from '#/modules/community/i18n/en';
import { communityEs } from '#/modules/community/i18n/es';
import { playerEn } from '#/modules/player/i18n/en';
import { playerEs } from '#/modules/player/i18n/es';
import { createI18n } from '#/shared/i18n/create-i18n';

export const createAppI18n = async (): Promise<i18n> =>
  await createI18n({
    es: {
      auth: authEs,
      champion: championEs,
      build: buildEs,
      community: communityEs,
      player: playerEs,
    },
    en: {
      auth: authEn,
      champion: championEn,
      build: buildEn,
      community: communityEn,
      player: playerEn,
    },
  });
