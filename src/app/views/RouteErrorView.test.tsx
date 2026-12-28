import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { reloadPage } from '#/shared/hooks/reload-page';
import { renderApp } from '#/test/render-app';

vi.mock('#/shared/hooks/reload-page', () => ({ reloadPage: vi.fn() }));
vi.mock('#/app/views/HomeView', () => ({
  HomeView: () => {
    throw new Error('Secret internal detail');
  },
}));

describe('route error', () => {
  it('keeps the layout, hides the detail and offers a reload', async () => {
    // React and the router report the error on the console.
    vi.spyOn(console, 'error').mockImplementation(vi.fn());
    vi.spyOn(console, 'warn').mockImplementation(vi.fn());
    const { user } = await renderApp();

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.queryByText(/secret internal detail/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reload page' }));

    expect(reloadPage).toHaveBeenCalledOnce();
  });
});
