import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { randomBuild } from '#/test/fixtures';
import { problem } from '#/test/problem';
import { renderApp } from '#/test/render-app';
import { server } from '#/test/server';

const url = '/api/v1/random-build';

const heading = async (name: string) => await screen.findByRole('heading', { level: 1, name });
const another = () => screen.getByRole('button', { name: 'Another build' });

describe('random build', () => {
  it('draws another build', async () => {
    const { user } = await renderApp('/random-build');
    await heading('Ahri');
    server.use(http.get(url, () => HttpResponse.json(randomBuild('Zed'))));

    await user.click(another());

    expect(await heading('Zed')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See the champion page' })).toHaveAttribute(
      'href',
      '/champions/Zed',
    );
  });

  it('asks only once when pressed twice', async () => {
    const counter = { requests: 0 };
    let release: () => void = () => undefined;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    server.use(
      http.get(url, async () => {
        counter.requests += 1;
        if (counter.requests === 1) return HttpResponse.json(randomBuild('Ahri'));
        await held;
        return HttpResponse.json(randomBuild('Zed'));
      }),
    );
    const { user } = await renderApp('/random-build');
    await heading('Ahri');

    await user.dblClick(another());

    expect(another()).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('heading', { level: 1, name: 'Ahri' })).toBeInTheDocument();

    release();

    expect(await heading('Zed')).toBeInTheDocument();
    expect(counter.requests).toBe(2);
  });

  it('keeps the previous build when the draw fails', async () => {
    const { user } = await renderApp('/random-build');
    await heading('Ahri');
    server.use(http.get(url, () => problem(503, 'catalog_not_ready')));

    await user.click(another());

    expect(await screen.findByRole('alert')).toHaveTextContent('catalog is not ready');
    expect(screen.getByRole('heading', { level: 1, name: 'Ahri' })).toBeInTheDocument();
  });

  it('filters by type through the URL and keeps the build if that draw fails', async () => {
    const tags: (string | null)[] = [];
    server.use(
      http.get(url, ({ request }) => {
        const tag = new URL(request.url).searchParams.get('tag');
        tags.push(tag);
        return tag === null
          ? HttpResponse.json(randomBuild('Ahri'))
          : problem(503, 'catalog_not_ready');
      }),
    );
    const { user, router } = await renderApp('/random-build');
    await heading('Ahri');

    await user.click(screen.getByRole('link', { name: 'Tank' }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Ahri' })).toBeInTheDocument();
    expect(router.state.location.search).toBe('?tag=Tank');
    // The first draw of a type, plus its single retry.
    expect(tags).toEqual([null, 'Tank', 'Tank']);
  });

  it('ignores an unknown type', async () => {
    await renderApp('/random-build?tag=Wizard');

    expect(await heading('Ahri')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'All' })).toHaveAttribute('aria-current', 'true');
  });

  it('marks the current page in the header', async () => {
    await renderApp('/random-build');

    expect(await screen.findByRole('link', { name: 'Random build' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});
