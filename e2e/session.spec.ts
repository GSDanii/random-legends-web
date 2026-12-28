import { expect, test } from './fixtures';
import { PASSWORD, passwordField, register, signOutButton } from './helpers';

test('signs out and back in to the page that was asked for', async ({ page, consoleGuard }) => {
  consoleGuard.allow(401, '/api/v1/auth/login$');
  const { email } = await register(page);
  await signOutButton(page).click();
  await expect(page.getByRole('banner').getByRole('link', { name: 'Sign in' })).toBeVisible();

  await page.goto('/login?next=%2Fchampions');
  await page.getByLabel('Email').fill(email);
  await passwordField(page).fill(`${PASSWORD}-wrong`);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert')).toHaveText('The email or password is not correct.');

  await passwordField(page).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL('/champions');

  await page.reload();
  await expect(signOutButton(page)).toBeVisible();
});

test('closes the session of the other tabs', async ({ page, context }) => {
  await register(page);
  await page.goto('/profile');
  const other = await context.newPage();
  await other.goto('/profile');
  await expect(other.getByRole('heading', { level: 1, name: 'My profile' })).toBeVisible();

  await signOutButton(page).click();

  await expect(other).toHaveURL(/\/login/);
});
