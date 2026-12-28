import { randomBytes } from 'node:crypto';
import { expect, type APIRequestContext, type Locator, type Page } from '@playwright/test';

export const PASSWORD = 'e2e-only-password';
export const RIOT_ID = 'Ember Fox#EUW';
export const RIVAL_RIOT_ID = 'Night Heron#EUW';
export const MATCH_ID = 'EUW1_7000000000';
export const RIVAL_NUMBER = 6;

export interface Account {
  readonly username: string;
  readonly email: string;
}

export const newAccount = (): Account => {
  const username = `e2e_${randomBytes(6).toString('hex')}`;
  return { username, email: `${username}@example.com` };
};

export const signOutButton = (page: Page): Locator =>
  page.getByRole('banner').getByRole('button', { name: 'Sign out' });

export const passwordField = (page: Page): Locator => page.getByLabel('Password', { exact: true });

// On a page that already shows the form, so that what was asked before is not lost.
export async function fillRegistration(page: Page, { username, email }: Account): Promise<void> {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Username').fill(username);
  await passwordField(page).fill(PASSWORD);
  await page.getByRole('button', { name: 'Create account' }).click();
}

export async function register(page: Page): Promise<Account> {
  const account = newAccount();
  await page.goto('/register');
  await fillRegistration(page, account);
  await expect(signOutButton(page)).toBeVisible();
  return account;
}

export async function signIn(page: Page, { email }: Account): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await passwordField(page).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(signOutButton(page)).toBeVisible();
}

export interface Api {
  readonly createPost: (title: string, body: string, championId?: string) => Promise<string>;
  readonly comment: (postId: string, body: string) => Promise<void>;
  readonly linkRiotAccount: () => Promise<void>;
}

// An account with what a test needs beforehand, made without going through the pages.
export async function apiAccount(
  request: APIRequestContext,
  account: Account = newAccount(),
): Promise<Account & Api> {
  const { username, email } = account;
  const registration = await request.post('/api/v1/auth/register', {
    data: { username, email, password: PASSWORD },
  });
  // 409: made by an earlier run.
  expect([201, 409]).toContain(registration.status());
  const login = await request.post('/api/v1/auth/login', {
    data: { email, password: PASSWORD },
  });
  expect(login.ok()).toBe(true);
  const { accessToken } = (await login.json()) as { accessToken: string };
  const headers = { Authorization: `Bearer ${accessToken}` };

  const randomBuild = async () => {
    const response = await request.get('/api/v1/random-build');
    return (await response.json()) as {
      champion: { id: string };
      boots: { id: number };
      items: { id: number }[];
    };
  };

  return {
    ...account,
    createPost: async (title, body, championId) => {
      const { champion, boots, items } = await randomBuild();
      const response = await request.post('/api/v1/posts', {
        headers,
        data: {
          title,
          body,
          build: {
            championId: championId ?? champion.id,
            itemIds: [boots, ...items].map(({ id }) => id),
          },
        },
      });
      expect(response.status()).toBe(201);
      const { id } = (await response.json()) as { id: string };
      return id;
    },
    comment: async (postId, body) => {
      const response = await request.post(`/api/v1/posts/${postId}/comments`, {
        headers,
        data: { body },
      });
      expect(response.status()).toBe(201);
    },
    linkRiotAccount: async () => {
      const [gameName, tagLine] = RIOT_ID.split('#');
      const response = await request.put('/api/v1/users/me/riot-account', {
        headers,
        data: { gameName, tagLine, platform: 'euw1' },
      });
      expect(response.status()).toBe(204);
    },
  };
}
