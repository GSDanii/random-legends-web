import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { randomBuild } from '#/test/fixtures';
import { problem } from '#/test/problem';
import { renderApp } from '#/test/render-app';
import { server } from '#/test/server';

const url = '/api/v1/random-build';

// Each draw brings the next champion, so a second draw would be noticed.
function drawInTurn(...ids: string[]) {
  const counter = { requests: 0 };
  server.use(
    http.get(url, () => {
      const id = ids[counter.requests] ?? 'Nobody';
      counter.requests += 1;
      return HttpResponse.json(randomBuild(id));
    }),
  );
  return counter;
}

const heading = async (name: string) => await screen.findByRole('heading', { level: 1, name });

describe('home', () => {
  it('shows the champion and then the same build', async () => {
    const counter = drawInTurn('Ahri', 'Zed');
    const { user } = await renderApp();
    await heading('Ahri');

    await user.click(screen.getByRole('link', { name: 'See the build' }));

    const items = await screen.findByRole('list', { name: 'Build items' });
    expect(within(items).getAllByRole('listitem')).toHaveLength(6);
    expect(items).toHaveTextContent('Ahri Boots');
    expect(screen.getByRole('heading', { level: 1, name: 'Ahri' })).toBeInTheDocument();
    expect(screen.getByText('16,100 gold')).toBeInTheDocument();
    expect(counter.requests).toBe(1);
  });

  it('draws another champion on request', async () => {
    drawInTurn('Ahri', 'Zed');
    const { user } = await renderApp();
    await heading('Ahri');

    await user.click(screen.getByRole('button', { name: 'Another champion' }));

    expect(await heading('Zed')).toBeInTheDocument();
  });

  it('shows the site title and a retry when the draw fails', async () => {
    server.use(http.get(url, () => problem(503, 'catalog_not_ready')));
    const { user } = await renderApp();

    expect(await screen.findByRole('alert')).toHaveTextContent('catalog is not ready');
    expect(screen.getByRole('heading', { level: 1, name: 'Random Legends' })).toBeInTheDocument();

    server.resetHandlers();
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await heading('Ahri')).toBeInTheDocument();
  });

  it('shows the champions of the week', async () => {
    await renderApp();

    expect(await screen.findByRole('link', { name: /Garen/ })).toHaveAttribute(
      'href',
      '/champions/Garen',
    );
  });

  it('keeps working when the rotation is down', async () => {
    server.use(http.get('/api/v1/champion-rotation', () => problem(503, 'riot_unavailable')));

    await renderApp();

    expect(await screen.findByRole('alert')).toHaveTextContent('Riot services are not available');
    expect(await heading('Ahri')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See the build' })).toBeInTheDocument();
  });

  it('is shown in Spanish', async () => {
    const { user } = await renderApp();
    await heading('Ahri');

    await user.selectOptions(screen.getByRole('combobox'), 'es');

    expect(screen.getByRole('link', { name: 'Ver la build' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Gratis esta semana' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Build al azar' })).toBeInTheDocument();
  });
});
