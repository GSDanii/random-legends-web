import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { champion, summary } from '#/test/fixtures';
import { problem } from '#/test/problem';
import { renderApp } from '#/test/render-app';
import { server } from '#/test/server';

const url = '/api/v1/champions/:id';

const heading = async (name: string) => await screen.findByRole('heading', { level: 1, name });
const columns = () =>
  within(screen.getByRole('table'))
    .getAllByRole('columnheader')
    .map((header) => header.textContent);

describe('champion', () => {
  it('shows the champion and names the tab after it', async () => {
    const { unmount } = await renderApp('/champions/Ahri');

    await heading('Ahri');

    expect(document.title).toBe('Ahri · Random Legends');
    expect(screen.getByText('The story of Ahri.')).toHaveAttribute('lang', 'en');
    expect(screen.getByText('Mana')).toBeInTheDocument();
    expect(screen.getByText('5 out of 10')).toBeInTheDocument();
    expect(screen.getByText('Play Ahri well.')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Ahri' })).toBeInTheDocument();
    expect(screen.getByRole('row', { name: 'Health 590' })).toBeInTheDocument();
    unmount();
    expect(document.title).toBe('Random Legends: random builds for League of Legends');
  });

  it('leaves out empty tips and names a missing resource', async () => {
    server.use(
      http.get(url, () =>
        HttpResponse.json(champion('Garen', { allyTips: [], enemyTips: [], resource: 'None' })),
      ),
    );

    await renderApp('/champions/Garen');

    await heading('Garen');
    expect(screen.queryByRole('heading', { name: /Tips/ })).not.toBeInTheDocument();
    expect(screen.getByText('None')).not.toHaveAttribute('lang');
  });

  it('shows a skin and drops the one whose artwork fails', async () => {
    const { user } = await renderApp('/champions/Ahri');
    await heading('Ahri');
    const skin = screen.getByRole('button', { name: 'Dynasty Ahri' });

    await user.click(skin);
    const main = screen.getByRole('img', { name: 'Dynasty Ahri' });
    fireEvent.error(main);

    expect(screen.queryByRole('button', { name: 'Dynasty Ahri' })).not.toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'Dynasty Ahri' })).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Ahri' })).toBeInTheDocument();
  });

  it.each(['Nobody', 'No%20body'])('says that %s does not exist', async (id) => {
    server.use(http.get(url, () => problem(404, 'champion_not_found')));

    await renderApp(`/champions/${id}`);

    expect(await heading('Champion not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See all champions' })).toHaveAttribute(
      'href',
      '/champions',
    );
  });

  it('shows the error and retries', async () => {
    server.use(http.get(url, () => problem(503, 'catalog_not_ready')));
    const { user } = await renderApp('/champions/Ahri');
    expect(await screen.findByRole('alert')).toHaveTextContent('catalog is not ready');

    server.resetHandlers();
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await heading('Ahri')).toBeInTheDocument();
  });

  it('compares with a rival found by name and removes it', async () => {
    server.use(
      http.get('/api/v1/champions', () =>
        HttpResponse.json({
          items: [summary('Ahri'), summary('Zed')],
          page: 1,
          pageSize: 7,
          total: 2,
        }),
      ),
    );
    const { user, router } = await renderApp('/champions/Ahri');
    await heading('Ahri');

    await user.type(screen.getByRole('searchbox', { name: 'Search for a rival' }), 'e');
    await user.click(await screen.findByRole('link', { name: 'Zed' }));

    await waitFor(() => {
      expect(columns()).toEqual(['Stat', 'Ahri', 'Zed']);
    });
    expect(router.state.location.search).toBe('?vs=Zed');
    expect(screen.queryByRole('link', { name: 'Ahri' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Remove rival' }));

    await waitFor(() => {
      expect(columns()).toEqual(['Stat', 'Ahri']);
    });
    expect(router.state.location.search).toBe('');
  });

  it('does not compare a champion with itself', async () => {
    await renderApp('/champions/Ahri?vs=Ahri');

    await heading('Ahri');
    expect(screen.getByRole('alert')).toHaveTextContent('cannot be compared with itself');
    expect(columns()).toEqual(['Stat', 'Ahri']);
  });

  it('keeps the page when the rival does not exist', async () => {
    server.use(
      http.get<{ id: string }>(url, ({ params }) =>
        params.id === 'Ahri'
          ? HttpResponse.json(champion('Ahri'))
          : problem(404, 'champion_not_found'),
      ),
    );

    await renderApp('/champions/Ahri?vs=Nobody');

    expect(await screen.findByRole('alert')).toHaveTextContent('could not find that champion');
    expect(screen.getByRole('heading', { level: 1, name: 'Ahri' })).toBeInTheDocument();
    expect(columns()).toEqual(['Stat', 'Ahri']);
  });

  it('is shown in Spanish', async () => {
    const { user } = await renderApp('/champions/Ahri');
    await heading('Ahri');

    await user.selectOptions(screen.getByRole('combobox'), 'es');

    expect(screen.getByRole('heading', { name: 'Historia' })).toBeInTheDocument();
    expect(screen.getByRole('row', { name: 'Velocidad de ataque 0,668' })).toBeInTheDocument();
    expect(screen.getByText('5 de 10')).toBeInTheDocument();
    expect(document.title).toBe('Ahri · Random Legends');
  });
});
