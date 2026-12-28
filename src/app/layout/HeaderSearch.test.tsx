import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '#/test/render-app';

describe('header search', () => {
  it('leads to the catalog with what was searched', async () => {
    const { user, router } = await renderApp('/community');

    await user.type(
      await screen.findByRole('searchbox', { name: 'Search champion' }),
      ' ahri {Enter}',
    );

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/champions');
    });
    expect(router.state.location.search).toBe('?search=ahri');
    expect(await screen.findByRole('searchbox', { name: 'Search by name' })).toHaveValue('ahri');
  });

  it('is not in the catalog, which has its own', async () => {
    await renderApp('/champions');

    expect(await screen.findByRole('searchbox', { name: 'Search by name' })).toBeInTheDocument();
    expect(screen.queryByRole('search')).not.toBeInTheDocument();
  });
});
