import { expect, test } from './fixtures';
import { register } from './helpers';

test('adds a favourite champion, lists it in the profile and removes it', async ({ page }) => {
  const { username } = await register(page);
  const favourite = page.getByRole('button', { name: 'Favourite' });
  const toProfile = page.getByRole('banner').getByRole('link', { name: username });

  await page.goto('/champions/Ahri');
  await expect(favourite).toHaveAttribute('aria-pressed', 'false');
  await favourite.click();
  await expect(favourite).toHaveAttribute('aria-pressed', 'true');
  await expect(favourite).toHaveAttribute('aria-disabled', 'false');

  await toProfile.click();
  await page.getByRole('main').getByRole('link', { name: /^Ahri/ }).click();
  await expect(favourite).toHaveAttribute('aria-pressed', 'true');
  await favourite.click();
  await expect(favourite).toHaveAttribute('aria-pressed', 'false');
  await expect(favourite).toHaveAttribute('aria-disabled', 'false');

  await toProfile.click();
  await expect(page.getByText('You have no favourite champions yet.')).toBeVisible();
});
