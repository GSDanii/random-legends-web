import type { Messages } from './es';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    enableSelector: true;
    resources: {
      translation: Messages;
    };
  }
}
