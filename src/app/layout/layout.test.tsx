import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '#/test/render-app';

describe('layout', () => {
  it('shows the Riot notice in English in both languages', async () => {
    const { user } = await renderApp();
    const notice =
      /Random Legends is not endorsed by Riot Games .* trademarks of Riot Games, Inc\./;
    expect(await screen.findByText(notice)).toHaveAttribute('lang', 'en');

    await user.selectOptions(screen.getByRole('combobox'), 'es');

    expect(screen.getByText(notice)).toBeInTheDocument();
  });

  it('offers a link to skip to the content', async () => {
    const { user } = await renderApp();
    await screen.findByRole('heading', { level: 1 });

    await user.tab();

    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus();
    expect(screen.getByRole('main')).toHaveAttribute('id', 'content');
  });

  it('shows a not found page', async () => {
    await renderApp('/does/not/exist');

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('moves focus to the content and scrolls to the top after navigating', async () => {
    const scrollTo = vi.fn();
    vi.stubGlobal('scrollTo', scrollTo);
    const { user } = await renderApp('/does-not-exist');
    const backHome = await screen.findByRole('link', { name: 'Back to home' });
    expect(screen.getByRole('main')).not.toHaveFocus();

    await user.click(backHome);

    expect(
      await screen.findByRole('heading', { name: 'A random build for your next game' }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('main')).toHaveFocus();
    });
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });
});
