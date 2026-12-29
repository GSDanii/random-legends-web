import { expect, test } from './fixtures';
import { register, RIOT_ID, RIVAL_RIOT_ID } from './helpers';

test('links a Riot account, walks through its matches and removes it', async ({ page }) => {
  await register(page);
  await page.goto('/profile');
  await page.getByLabel('Riot ID').fill(RIOT_ID);
  await page.getByRole('button', { name: 'Link account' }).click();

  await expect(page.getByText('Gold II')).toBeVisible();
  const matches = page.getByRole('main').getByRole('listitem').filter({ hasText: 'KDA' });
  await expect(matches).toHaveCount(5);
  await expect(
    matches.first().getByRole('group', { name: 'Spells and runes' }).getByRole('img'),
  ).toHaveCount(4);
  await expect(matches.first().getByRole('list', { name: 'Your team' })).toBeVisible();
  await page.getByRole('button', { name: 'Load more' }).click();
  await expect(matches).toHaveCount(6);

  await matches.first().getByRole('link').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Victory' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Your team' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Enemy team' })).toBeVisible();
  await expect(page.getByText('Hidden player')).toBeVisible();

  await expect(page.getByRole('list', { name: 'Objectives' })).toHaveCount(2);
  await expect(page.getByRole('list', { name: 'Bans' }).first().getByRole('img')).toHaveCount(5);

  await page.getByRole('link', { name: RIVAL_RIOT_ID }).click();
  await expect(page.getByRole('heading', { level: 1, name: RIVAL_RIOT_ID })).toBeVisible();
  await expect(page.getByText('Platinum IV')).toBeVisible();
  await expect(matches.first().getByRole('list', { name: 'Their team' })).toBeVisible();

  await page.getByRole('link', { name: 'Back to match' }).click();
  await page.getByRole('link', { name: 'Back to profile' }).click();
  await page.getByRole('button', { name: 'Remove' }).click();
  await page.getByRole('button', { name: 'Remove' }).click();
  await expect(page.getByText('Link your Riot account to see your rank')).toBeVisible();
});

test('says when a Riot ID does not exist', async ({ page }) => {
  await register(page);
  await page.goto('/profile');
  await page.getByLabel('Riot ID').fill('Nobody Here#EUW');
  await page.getByRole('button', { name: 'Link account' }).click();

  await expect(page.getByText('We could not find that player.')).toBeVisible();
  await expect(page.getByLabel('Riot ID')).toBeFocused();
});
