import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { randomBuild } from '#/test/fixtures';
import { problem } from '#/test/problem';
import { renderApp } from '#/test/render-app';
import { server } from '#/test/server';

const url = '/api/v1/random-build';
const headline = 'A random build for your next game';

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
const centre = async (name: string) =>
  await screen.findByRole('link', { name: `${name}: see this build` });
const roll = () => screen.getByRole('button', { name: 'Roll a build' });

describe('home', () => {
  it('leads from the champion in the middle to its build', async () => {
    const counter = drawInTurn('Ahri', 'Zed');
    const { user } = await renderApp();

    await user.click(await centre('Ahri'));

    const items = await screen.findByRole('list', { name: 'Build items' });
    expect(within(items).getAllByRole('listitem')).toHaveLength(6);
    expect(items).toHaveTextContent('Ahri Boots');
    expect(screen.getByRole('heading', { level: 1, name: 'Ahri' })).toBeInTheDocument();
    expect(screen.getByText('16,100 gold')).toBeInTheDocument();
    expect(counter.requests).toBe(1);
  });

  it('draws another build on request', async () => {
    const counter = drawInTurn('Ahri', 'Zed');
    const { user } = await renderApp();
    await centre('Ahri');

    await user.click(roll());

    expect(await heading('Zed')).toBeInTheDocument();
    expect(counter.requests).toBe(2);
  });

  it('stays up without a build', async () => {
    server.use(http.get(url, () => problem(503, 'catalog_not_ready')));
    const { queryClient } = await renderApp();

    expect(await heading(headline)).toBeInTheDocument();
    await waitFor(() => {
      expect(queryClient.isFetching()).toBe(0);
    });
    expect(screen.queryByRole('link', { name: /see this build/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(roll()).toBeInTheDocument();
  });

  it('stays up without the catalog', async () => {
    server.use(http.get('/api/v1/champions', () => problem(503, 'catalog_not_ready')));
    const { queryClient } = await renderApp();

    expect(await centre('Ahri')).toBeInTheDocument();
    await waitFor(() => {
      expect(queryClient.isFetching()).toBe(0);
    });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Get to know every champion/ })).toHaveAttribute(
      'href',
      '/champions',
    );
  });

  it('shows the champions of the week', async () => {
    await renderApp();

    expect(await screen.findByRole('link', { name: 'Garen' })).toHaveAttribute(
      'href',
      '/champions/Garen',
    );
  });

  it('keeps working when the rotation is down', async () => {
    server.use(http.get('/api/v1/champion-rotation', () => problem(503, 'riot_unavailable')));

    await renderApp();

    expect(await screen.findByRole('alert')).toHaveTextContent('Riot services are not available');
    expect(await centre('Ahri')).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /Post 1/ })).toBeInTheDocument();
  });

  it('keeps working when the community is down', async () => {
    server.use(http.get('/api/v1/posts', () => problem(500, 'unexpected')));

    await renderApp();

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
    expect(await screen.findByRole('link', { name: 'Garen' })).toBeInTheDocument();
    expect(await centre('Ahri')).toBeInTheDocument();
  });

  it('is shown in Spanish', async () => {
    const { user } = await renderApp();
    await heading(headline);

    await user.selectOptions(screen.getByRole('combobox'), 'es');

    expect(screen.getByRole('button', { name: 'Tirar una build' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver campeones' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Gratis esta semana' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Build al azar' })).toBeInTheDocument();
  });
});
