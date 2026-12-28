import type { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { apiAccount, PASSWORD, passwordField } from './helpers';

const MAX_TABS = 30;

async function tabTo(page: Page, target: Locator): Promise<void> {
  for (let presses = 0; presses < MAX_TABS; presses += 1) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((element) => element === document.activeElement)) break;
  }
  await expect(target).toBeFocused();
  await expect(target).not.toHaveCSS('outline-style', 'none');
}

test('signs in and publishes without a mouse', async ({ page, request }) => {
  const { email } = await apiAccount(request);
  await page.goto('/login?next=%2Fcommunity%2Fnew');
  await expect(page.getByRole('heading', { level: 1, name: 'Sign in' })).toBeVisible();

  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();

  await tabTo(page, page.getByLabel('Email'));
  await page.keyboard.type(email);
  await tabTo(page, passwordField(page));
  await page.keyboard.type(PASSWORD);
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL('/community/new');
  await expect(page.getByRole('main')).toBeFocused();
  await tabTo(page, page.getByLabel('Title'));
  await page.keyboard.type('Written with the keyboard');
  await tabTo(page, page.getByLabel('Text'));
  await page.keyboard.type('No mouse was needed.');
  await tabTo(page, page.getByRole('button', { name: 'Publish' }));
  await page.keyboard.press('Enter');

  await expect(
    page.getByRole('heading', { level: 1, name: 'Written with the keyboard' }),
  ).toBeVisible();
  await expect(page.getByRole('main')).toBeFocused();
});
