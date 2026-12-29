import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { signIn } from './helpers';
import { open, PUBLIC_PAGES, seedPages, type PageCase } from './pages';

test.use({ viewport: { width: 375, height: 812 } });

const TABS = 40;

async function expectNoSideScroll(page: Page, pages: readonly PageCase[]): Promise<void> {
  for (const pageCase of pages) {
    await open(page, pageCase);
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect.soft(width, pageCase.path).toBeLessThanOrEqual(375);
  }
}

test('no public page scrolls sideways on a phone', async ({ page, request }) => {
  await seedPages(request);

  await expectNoSideScroll(page, PUBLIC_PAGES);
});

test('no page of a user scrolls sideways on a phone', async ({ page, request }) => {
  const { account, pages } = await seedPages(request);
  await signIn(page, account);

  await expectNoSideScroll(page, pages);
});

test('the bottom bar does not cover the focused element on a phone', async ({ page, request }) => {
  await seedPages(request);
  await open(page, { path: '/', heading: /.+/, loaded: /comments?$/ });
  const bar = page.getByRole('navigation', { name: 'Main' });
  await expect(bar).toBeInViewport();

  let checked = 0;
  for (let presses = 0; presses < TABS; presses += 1) {
    await page.keyboard.press('Tab');
    const gap = await bar.evaluate((menu) => {
      const focused = document.activeElement;
      if (!focused || focused === document.body || menu.contains(focused)) return null;
      return menu.getBoundingClientRect().top - focused.getBoundingClientRect().bottom;
    });
    if (gap === null) continue;
    checked += 1;
    expect.soft(gap, `tab ${String(presses + 1)}`).toBeGreaterThanOrEqual(0);
  }
  expect(checked).toBeGreaterThan(10);
});
