import type { AuthMessages } from '#/modules/auth/i18n/es';
import type { BuildMessages } from '#/modules/build/i18n/es';
import type { ChampionMessages } from '#/modules/champion/i18n/es';
import type { Messages } from '#/shared/i18n/es';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    enableSelector: true;
    resources: {
      translation: Messages;
      auth: AuthMessages;
      champion: ChampionMessages;
      build: BuildMessages;
    };
  }
}
