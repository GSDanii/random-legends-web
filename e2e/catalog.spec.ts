import { expect, test } from './fixtures';

test('searches and filters the catalog, and comes back to it from a champion', async ({ page }) => {
  await page.goto('/champions');
  await expect(page).toHaveTitle('Champions · Random Legends');
  await page.getByRole('searchbox', { name: 'Search by name' }).fill('ah');
  await expect(page).toHaveURL(/search=ah/);
  await page
    .getByRole('navigation', { name: 'Filter by type' })
    .getByRole('link', { name: 'Mage' })
    .click();
  await expect(page).toHaveURL('/champions?tag=Mage&search=ah');

  await page.getByRole('link', { name: /^Ahri/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Ahri' })).toBeVisible();
  await page.goBack();

  await expect(page).toHaveURL('/champions?tag=Mage&search=ah');
  await expect(page.getByRole('searchbox', { name: 'Search by name' })).toHaveValue('ah');
  await expect(page.getByRole('link', { name: /^Ahri/ })).toBeVisible();
});
