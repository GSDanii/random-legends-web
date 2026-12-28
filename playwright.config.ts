import { defineConfig, devices } from '@playwright/test';

const isCi = process.env.CI !== undefined;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: isCi,
  retries: isCi ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    ...devices['Desktop Chrome'],
    // The installed Chrome, so that no browser is downloaded.
    channel: 'chrome',
    baseURL: 'http://127.0.0.1:8090',
    locale: 'en-US',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'e2e', testMatch: /\.spec\.ts$/ },
    { name: 'screenshots', testMatch: /screenshots\.ts$/ },
  ],
});
