import { test as base, expect, type BrowserContext } from '@playwright/test';

const failedWith = (status: number, url: string): RegExp =>
  new RegExp(`status of ${String(status)} .* ${url}`);

const EXPECTED_ERRORS = [
  // Not having a linked Riot account is an answer of the API.
  failedWith(404, 'http://[^/]+/api/v1/users/me/riot-account$'),
  // Riot refuses some artwork, and the gallery drops that skin.
  failedWith(403, 'https://ddragon\\.leagueoflegends\\.com/cdn/img/champion/splash/'),
];

interface ConsoleGuard {
  readonly allow: (status: number, path: string) => void;
  // For contexts other than the one of the test.
  readonly watch: (context: BrowserContext) => void;
}

export const test = base.extend<{ consoleGuard: ConsoleGuard }>({
  consoleGuard: [
    async ({ context }, use) => {
      const errors: string[] = [];
      const allowed = [...EXPECTED_ERRORS];
      const watch = (watched: BrowserContext): void => {
        watched.on('console', (message) => {
          if (message.type() === 'error') {
            errors.push(`${message.text()} ${message.location().url}`);
          }
        });
        watched.on('weberror', (webError) => {
          errors.push(webError.error().message);
        });
      };
      watch(context);

      await use({
        allow: (status, path) => allowed.push(failedWith(status, `http://[^/]+${path}`)),
        watch,
      });

      expect(errors.filter((error) => !allowed.some((pattern) => pattern.test(error)))).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
