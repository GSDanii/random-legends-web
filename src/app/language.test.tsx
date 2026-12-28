import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '#/test/render-app';

const pitchEs = /te damos un campeón/i;
const pitchEn = /we give you a champion/i;

const browserSpeaks = (...languages: string[]) => {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages);
};

const throwSecurityError = () => {
  throw new DOMException('Blocked', 'SecurityError');
};

describe('language', () => {
  it('follows the browser language', async () => {
    browserSpeaks('es-ES', 'en');

    await renderApp();

    expect(await screen.findByText(pitchEs)).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute('lang', 'es');
    expect(document.title).toBe('Random Legends: builds al azar para League of Legends');
  });

  it('falls back to English for other browser languages', async () => {
    browserSpeaks('fr-FR');

    await renderApp();

    expect(await screen.findByText(pitchEn)).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute('lang', 'en');
  });

  it('changes the language and remembers the choice', async () => {
    browserSpeaks('en-US');
    const { user, unmount } = await renderApp();
    await screen.findByText(pitchEn);

    await user.selectOptions(screen.getByRole('combobox', { name: 'Language' }), 'Español');

    expect(screen.getByText(pitchEs)).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Idioma' })).toHaveValue('es');
    expect(document.documentElement).toHaveAttribute('lang', 'es');
    expect(document.title).toContain('builds al azar');

    unmount();
    await renderApp();

    expect(await screen.findByText(pitchEs)).toBeInTheDocument();
  });

  it('works when localStorage cannot be accessed', async () => {
    browserSpeaks('en-US');
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(throwSecurityError);
    const { user } = await renderApp();
    await screen.findByText(pitchEn);

    await user.selectOptions(screen.getByRole('combobox', { name: 'Language' }), 'Español');

    expect(screen.getByText(pitchEs)).toBeInTheDocument();
    // The shared teardown clears the storage, so it has to be readable again.
    vi.restoreAllMocks();
  });
});
