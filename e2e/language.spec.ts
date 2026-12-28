import { expect, test } from './fixtures';

test.use({ locale: 'es-ES' });

test('changes the language and remembers it', async ({ page }) => {
  await page.goto('/champions');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');

  await page.getByRole('combobox', { name: 'Idioma' }).selectOption('en');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1, name: 'Champions' })).toBeVisible();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1, name: 'Champions' })).toBeVisible();
});
