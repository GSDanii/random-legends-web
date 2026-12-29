import { expect, test } from './fixtures';
import { fillRegistration, newAccount } from './helpers';

test('keeps the drawn build through the registration needed to publish it', async ({ page }) => {
  await page.goto('/random-build');
  await expect(page).toHaveTitle('Random build · Random Legends');
  const champion = page.getByRole('heading', { level: 1 });
  await expect(page.getByRole('list', { name: 'Build items' })).toBeVisible();
  const drawn = page.waitForResponse('**/api/v1/random-build*');
  await page.getByRole('button', { name: 'Another build' }).click();
  await drawn;
  await expect(page.getByRole('button', { name: 'Another build' })).toBeEnabled();
  const name = await champion.innerText();

  await page.getByRole('button', { name: 'Publish this build' }).click();
  await expect(page).toHaveURL('/login?next=%2Fcommunity%2Fnew');
  await page.getByRole('link', { name: 'Create one' }).click();
  // The sign in form also has an email, and stays until the next page has loaded.
  await expect(page.getByRole('heading', { level: 1, name: 'Create account' })).toBeVisible();
  await fillRegistration(page, newAccount());

  await expect(page).toHaveURL('/community/new');
  await expect(page.getByRole('group', { name: 'Build' }).getByText(name)).toBeVisible();
});
