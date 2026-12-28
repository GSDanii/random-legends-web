import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { signIn } from './helpers';
import { open, PUBLIC_PAGES, seedPages, type PageCase } from './pages';

test.use({ viewport: { width: 375, height: 812 } });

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
