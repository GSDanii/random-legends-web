import { stat } from 'node:fs/promises';
import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { apiAccount, MATCH_ID, signIn } from './helpers';
import { open, type PageCase } from './pages';

const MAX_BYTES = 250_000;

test.use({ viewport: { width: 1280, height: 800 }, contextOptions: { reducedMotion: 'reduce' } });

async function capture(page: Page, name: string, pageCase: PageCase): Promise<void> {
  await open(page, pageCase);
  await page.evaluate(() => document.fonts.ready);
  // Images further down load lazily and are not part of the capture.
  await page.waitForFunction(() =>
    [...document.images]
      .filter((image) => image.getBoundingClientRect().top < window.innerHeight)
      .every((image) => image.complete),
  );
  const path = `docs/screenshots/${name}.jpg`;
  await page.screenshot({ path, type: 'jpeg', quality: 70 });
  expect((await stat(path)).size).toBeLessThan(MAX_BYTES);
}

// Meant for a freshly started environment, so that only these posts show up.
test('captures the pages shown in the README', async ({ page, request }) => {
  const ember = await apiAccount(request, {
    username: 'ember_fox',
    email: 'ember_fox@example.com',
  });
  const heron = await apiAccount(request, {
    username: 'night_heron',
    email: 'night_heron@example.com',
  });
  await ember.linkRiotAccount();
  await heron.createPost(
    'Slow start, strong finish',
    'Farm safely for the first minutes and group up once you have two items.',
    'Ahri',
  );
  const post = await ember.createPost(
    'Roaming from the middle lane',
    'Push the wave, then help the side lanes before your opponent can answer.',
    'Lux',
  );
  await heron.comment(post, 'Works even better with a jungler who follows.');

  await capture(page, 'home', { path: '/', heading: /.+/, loaded: 'See the build' });
  await capture(page, 'champion', { path: '/champions/Ahri', heading: 'Ahri', loaded: 'Lore' });
  await capture(page, 'random-build', {
    path: '/random-build',
    heading: /.+/,
    loaded: 'Total gold',
  });
  await capture(page, 'community', { path: '/community', heading: 'Community', loaded: /comment/ });
  await signIn(page, ember);
  const match: PageCase = {
    path: `/profile/matches/${MATCH_ID}`,
    heading: 'Victory',
    loaded: 'Enemy team',
  };
  await capture(page, 'match', match);
  await page.setViewportSize({ width: 375, height: 812 });
  await capture(page, 'match-mobile', match);
});
