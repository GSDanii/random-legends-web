import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { describe, expect, it, vi } from 'vitest';
import { createI18n } from '#/shared/i18n/create-i18n';
import { ErrorState } from './ErrorState';

describe('ErrorState', () => {
  it('shows the translated message and retries', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <I18nextProvider i18n={await createI18n()}>
        <ErrorState code="riot_unavailable" onRetry={onRetry} />
      </I18nextProvider>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Riot services are not available');

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(onRetry).toHaveBeenCalledOnce();
  });
});
