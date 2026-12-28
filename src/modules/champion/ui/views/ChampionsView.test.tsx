import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { summary } from '#/test/fixtures';
import { problem } from '#/test/problem';
import { renderApp } from '#/test/render-app';
import { server } from '#/test/server';

const url = '/api/v1/champions';
const queries: string[] = [];

// Thirty champions, so there are two pages.
const catalog = Array.from({ length: 30 }, (_, index) => summary(`Champion${String(index + 1)}`));

beforeEach(() => {
  queries.length = 0;
  server.use(
    http.get(url, ({ request }) => {
      const params = new URL(request.url).searchParams;
      queries.push(params.toString());
      const search = params.get('search') ?? '';
      const page = Number(params.get('page'));
      const found = catalog.filter(({ name }) => name.includes(search));
      return HttpResponse.json({
        items: found.slice((page - 1) * 24, page * 24),
        page,
        pageSize: 24,
        total: found.length,
      });
    }),
  );
});

const card = (number: number) =>
  screen.queryByRole('link', { name: new RegExp(`^Champion${String(number)} `) });
const count = async (text: string) => await screen.findByText(text);

describe('champions', () => {
  it('opens the page and type of the URL and goes back to the previous filter', async () => {
    const { user, router } = await renderApp('/champions?tag=Mage');
    await count('30 champions');
    await user.click(screen.getByRole('link', { name: 'Page 2' }));
    await waitFor(() => {
      expect(card(25)).toBeInTheDocument();
    });
    expect(queries.at(-1)).toBe('tag=Mage&page=2&pageSize=24');

    await user.click(screen.getByRole('link', { name: 'Tank' }));

    await waitFor(() => {
      expect(queries.at(-1)).toBe('tag=Tank&page=1&pageSize=24');
    });
    expect(router.state.location.search).toBe('?tag=Tank');

    await router.navigate(-1);

    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'Mage' })).toHaveAttribute('aria-current', 'true');
    });
    expect(router.state.location.search).toBe('?tag=Mage&page=2');
  });

  it('searches by name from the first page', async () => {
    const { user, router } = await renderApp('/champions?page=2');
    await count('30 champions');
    const box = screen.getByRole('searchbox', { name: 'Search by name' });

    await user.type(box, 'Champion3');

    expect(await count('2 champions')).toHaveAttribute('role', 'status');
    expect(router.state.location.search).toBe('?search=Champion3');
    expect(box).toHaveValue('Champion3');
    // One request for the page opened and one once typing stops.
    expect(queries).toHaveLength(2);

    await user.click(screen.getByRole('link', { name: 'Champions' }));

    await waitFor(() => {
      expect(box).toHaveValue('');
    });
  });

  it('ignores invalid parameters', async () => {
    await renderApp('/champions?tag=Wizard&page=-3');

    await count('30 champions');
    expect(queries).toEqual(['page=1&pageSize=24']);
  });

  it('says when nothing matches', async () => {
    await renderApp('/champions?search=Nobody');

    expect(await count('No champion matches the search.')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('0 champions');
  });

  it('offers the first page beyond the end', async () => {
    const { user } = await renderApp('/champions?page=9');

    await user.click(await screen.findByRole('link', { name: 'Back to the first page' }));

    await waitFor(() => {
      expect(card(1)).toBeInTheDocument();
    });
  });

  it('shows a translated error and recovers', async () => {
    server.use(http.get(url, () => HttpResponse.error()));
    const { user } = await renderApp('/champions');
    expect(await screen.findByRole('alert')).toHaveTextContent('Cannot reach the server');

    await user.selectOptions(screen.getByRole('combobox'), 'es');
    expect(screen.getByRole('alert')).toHaveTextContent('No hay conexión con el servidor');

    server.use(
      http.get(url, () =>
        HttpResponse.json({ items: [summary('Ahri')], page: 1, pageSize: 24, total: 1 }),
      ),
    );
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await count('1 campeón')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ahri Mago' })).toBeInTheDocument();
  });

  it('reports a server error', async () => {
    server.use(http.get(url, () => problem(503, 'catalog_not_ready')));

    await renderApp('/champions');

    expect(await screen.findByRole('alert')).toHaveTextContent('catalog is not ready');
  });
});
