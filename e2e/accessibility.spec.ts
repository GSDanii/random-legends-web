import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { MATCH_ID, passwordField, signIn } from './helpers';
import { open, PUBLIC_PAGES, seedPages, type PageCase } from './pages';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const MISSING_POST = '00000000-0000-4000-8000-000000000000';
const VIEWPORTS = [
  { width: 1280, height: 800 },
  { width: 375, height: 812 },
];

// Fading elements would be measured half transparent.
test.use({ contextOptions: { reducedMotion: 'reduce' } });

async function expectNoViolations(page: Page, where: string): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  const found = violations.map(({ id, nodes }) => ({
    id,
    targets: nodes.map(({ target }) => target.join(' ')),
  }));
  expect.soft(found, where).toEqual([]);
}

async function checkPages(page: Page, pages: readonly PageCase[]): Promise<void> {
  for (const pageCase of pages) {
    await open(page, pageCase);
    await expectNoViolations(page, pageCase.path);
  }
}

for (const viewport of VIEWPORTS) {
  test.describe(`at ${String(viewport.width)} px`, () => {
    test.use({ viewport });

    test('public pages have no violations', async ({ page, request }) => {
      await seedPages(request);

      await checkPages(page, PUBLIC_PAGES);
    });

    test('pages of a user have no violations', async ({ page, request }) => {
      const { account, pages } = await seedPages(request);
      await signIn(page, account);

      await checkPages(page, [...PUBLIC_PAGES.slice(0, 5), ...pages]);
    });

    test('the open data of a player has no violations', async ({ page, request }) => {
      const { account } = await seedPages(request);
      await signIn(page, account);
      await page.goto(`/profile/matches/${MATCH_ID}`);
      await page
        .getByRole('button', { name: /^More about/ })
        .first()
        .click();
      await expect(page.getByText('damage taken')).toBeVisible();

      await expectNoViolations(page, 'open player');
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(width).toBeLessThanOrEqual(viewport.width);
    });

    test('form errors and confirmations have no violations', async ({
      page,
      request,
      consoleGuard,
    }) => {
      consoleGuard.allow(401, '/api/v1/auth/login$');
      const { account, postId } = await seedPages(request);

      await page.goto('/register');
      await page.getByRole('button', { name: 'Create account' }).click();
      await expect(page.getByText('Enter a valid email.')).toBeVisible();
      await expectNoViolations(page, 'register errors');

      await page.goto('/login');
      await page.getByLabel('Email').fill(account.email);
      await passwordField(page).fill('not the right password');
      await page.getByRole('button', { name: 'Sign in' }).click();
      await expect(page.getByRole('alert')).toBeVisible();
      await expectNoViolations(page, 'login failure');

      await signIn(page, account);
      await page.goto('/community/new');
      await page.getByRole('button', { name: 'Publish' }).click();
      await expect(page.getByText('The title must have')).toBeVisible();
      await expectNoViolations(page, 'post errors');

      await page.goto('/profile');
      await page.getByRole('button', { name: 'Change' }).click();
      await page.getByLabel('Riot ID').fill('wrong');
      await page.getByRole('button', { name: 'Save' }).click();
      await expect(page.getByText('Write the Riot ID as Name#TAG.')).toBeVisible();
      await expectNoViolations(page, 'Riot ID error');

      await page.goto(`/community/${postId}`);
      await page.getByRole('button', { name: 'Delete' }).first().click();
      await expect(page.getByText('Are you sure?')).toBeVisible();
      await expectNoViolations(page, 'delete confirmation');
    });

    test('pages of what is not found are titled and have no violations', async ({
      page,
      request,
      consoleGuard,
    }) => {
      const { account } = await seedPages(request);
      consoleGuard.allow(404, '/api/v1/champions/Nobody$');
      consoleGuard.allow(404, `/api/v1/posts/${MISSING_POST}`);
      consoleGuard.allow(404, '/api/v1/users/me/riot-account/matches/');
      await signIn(page, account);

      const missing = [
        { path: '/nothing/here', heading: 'Page not found' },
        { path: '/champions/Nobody', heading: 'Champion not found' },
        { path: `/community/${MISSING_POST}`, heading: 'This post does not exist' },
        { path: `/community/${MISSING_POST}/edit`, heading: 'This post does not exist' },
        { path: '/profile/matches/EUW1_1', heading: 'We could not find that match.' },
        {
          path: `/profile/matches/${MATCH_ID}/players/99`,
          heading: 'That player is not in the match.',
        },
      ];
      for (const pageCase of missing) {
        await open(page, pageCase);
        await expect.soft(page).toHaveTitle(`${pageCase.heading} · Random Legends`);
        await expectNoViolations(page, pageCase.path);
      }
    });
  });
}
