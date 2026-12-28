import { screen, waitFor } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { startSession } from '#/shared/infra/session/session-store';
import { favouritePage, tokens } from '#/test/fixtures';
import { problem } from '#/test/problem';
import { renderApp } from '#/test/render-app';
import { server } from '#/test/server';

const list = '/api/v1/users/me/favourite-champions';
const one = `${list}/:id`;

const button = async () => await screen.findByRole('button', { name: 'Favourite' });

async function renderChampion() {
  startSession(tokens('Faker'));
  return await renderApp('/champions/Ahri');
}

describe('favourite champion', () => {
  it('does not claim a state while the favourites load', async () => {
    server.use(
      http.get(list, async () => {
        await delay('infinite');
        return HttpResponse.json(favouritePage([]));
      }),
    );

    await renderChampion();

    expect(await button()).not.toHaveAttribute('aria-pressed');
    expect(await button()).toHaveAttribute('aria-disabled', 'true');
  });

  it('changes at once and ignores a second press while saving', async () => {
    let saved: readonly string[] = [];
    let requests = 0;
    let release: () => void = () => undefined;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    server.use(
      http.get(list, () => HttpResponse.json(favouritePage(saved))),
      http.put(one, async () => {
        requests += 1;
        await held;
        saved = ['Ahri'];
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { user } = await renderChampion();
    await waitFor(async () => {
      expect(await button()).toHaveAttribute('aria-pressed', 'false');
    });

    await user.click(await button());

    await waitFor(async () => {
      expect(await button()).toHaveAttribute('aria-pressed', 'true');
    });
    expect(await button()).toHaveAttribute('aria-disabled', 'true');
    await user.click(await button());

    release();

    await waitFor(async () => {
      expect(await button()).toHaveAttribute('aria-disabled', 'false');
    });
    expect(await button()).toHaveAttribute('aria-pressed', 'true');
    expect(requests).toBe(1);
  });

  it('goes back and says so when saving fails', async () => {
    server.use(
      http.get(list, () => HttpResponse.json(favouritePage(['Ahri']))),
      http.delete(one, () => problem(500, 'unexpected')),
    );
    const { user } = await renderChampion();
    await waitFor(async () => {
      expect(await button()).toHaveAttribute('aria-pressed', 'true');
    });

    await user.click(await button());

    expect(await screen.findByRole('alert')).toHaveTextContent('could not be saved');
    expect(await button()).toHaveAttribute('aria-pressed', 'true');
  });

  it('links to the login without a session', async () => {
    await renderApp('/champions/Ahri');

    expect(await screen.findByRole('link', { name: 'Sign in to add favourites' })).toHaveAttribute(
      'href',
      '/login?next=%2Fchampions%2FAhri',
    );
  });
});
