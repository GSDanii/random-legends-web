import { expect, type APIRequestContext, type Page } from '@playwright/test';
import { apiAccount, MATCH_ID, RIVAL_NUMBER, RIVAL_RIOT_ID, type Account } from './helpers';

export interface PageCase {
  readonly path: string;
  readonly heading: string | RegExp;
  // Something that is only there once the data has arrived.
  readonly loaded?: string | RegExp;
}

export const PUBLIC_PAGES: readonly PageCase[] = [
  { path: '/', heading: /.+/, loaded: 'See the build' },
  { path: '/random-build', heading: /.+/, loaded: 'Total gold' },
  { path: '/champions', heading: 'Champions', loaded: 'Ahri' },
  { path: '/champions/Ahri?vs=Garen', heading: 'Ahri', loaded: 'Remove rival' },
  { path: '/community', heading: 'Community', loaded: /comments?$/ },
  { path: '/login', heading: 'Sign in' },
  { path: '/register', heading: 'Create account' },
];

export interface SeededPages {
  readonly account: Account;
  readonly postId: string;
  readonly pages: readonly PageCase[];
}

export async function seedPages(request: APIRequestContext): Promise<SeededPages> {
  const account = await apiAccount(request);
  const postId = await account.createPost('A build to look at', 'It plays well in the late game.');
  await account.comment(postId, 'I will try it tonight.');
  await account.linkRiotAccount();
  const match = `/profile/matches/${MATCH_ID}`;

  return {
    account,
    postId,
    pages: [
      { path: '/profile', heading: 'My profile', loaded: 'Gold II' },
      { path: match, heading: /Victory|Defeat/, loaded: 'Enemy team' },
      {
        path: `${match}/players/${String(RIVAL_NUMBER)}`,
        heading: RIVAL_RIOT_ID,
        loaded: 'Platinum IV',
      },
      { path: '/community/new', heading: 'New post' },
      { path: `/community/${postId}`, heading: 'A build to look at', loaded: 'Your comment' },
      { path: `/community/${postId}/edit`, heading: 'Edit post', loaded: 'Save changes' },
      { path: `/champions/Ahri`, heading: 'Ahri', loaded: 'Favourite' },
    ],
  };
}

export async function open(page: Page, { path, heading, loaded }: PageCase): Promise<void> {
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
  if (loaded !== undefined) await expect(page.getByText(loaded).first()).toBeVisible();
  await expect(page.getByText('Loading', { exact: true })).toHaveCount(0);
}
