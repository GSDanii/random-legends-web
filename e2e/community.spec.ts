import { expect, test } from './fixtures';
import { register } from './helpers';

test('publishes, edits, comments and deletes, only for the author', async ({
  page,
  browser,
  consoleGuard,
}) => {
  await register(page);
  await page.goto('/community');
  await page.getByRole('link', { name: 'Write a post' }).click();
  await page.getByLabel('Title').fill('Early pressure');
  await page.getByLabel('Text').fill('Take the first objective and keep the lead.');
  await page.getByRole('button', { name: 'Publish' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Early pressure' })).toBeVisible();
  const post = page.url();

  await page.getByRole('link', { name: 'Edit' }).click();
  await page.getByLabel('Title').fill('Early pressure, revisited');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Early pressure, revisited' }),
  ).toBeVisible();

  await page.getByLabel('Your comment').fill('It works with a tank in front.');
  await page.getByRole('button', { name: 'Comment', exact: true }).click();
  const comment = page.getByRole('listitem').filter({ hasText: 'It works with a tank in front.' });
  await expect(comment).toBeVisible();

  const stranger = await browser.newContext();
  consoleGuard.watch(stranger);
  const other = await stranger.newPage();
  await register(other);
  await other.goto(post);
  await expect(other.getByText('It works with a tank in front.')).toBeVisible();
  await expect(other.getByLabel('Your comment')).toBeVisible();
  await expect(other.getByRole('link', { name: 'Edit' })).toHaveCount(0);
  await expect(other.getByRole('button', { name: 'Delete' })).toHaveCount(0);
  await stranger.close();

  await comment.getByRole('button', { name: 'Delete' }).click();
  await comment.getByRole('button', { name: 'Delete' }).click();
  await expect(comment).toHaveCount(0);

  await page.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page).toHaveURL('/community');
  await expect(page.getByRole('link', { name: 'Early pressure, revisited' })).toHaveCount(0);
});
