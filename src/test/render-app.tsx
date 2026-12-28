import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { onTestFinished } from 'vitest';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { AppProviders } from '#/app/AppProviders';
import { connectSession } from '#/app/connect-session';
import { createQueryClient } from '#/app/create-query-client';
import { createAppI18n } from '#/app/i18n/create-app-i18n';
import { routes } from '#/app/routes';

export async function renderApp(path = '/') {
  const user = userEvent.setup();
  const i18n = await createAppI18n();
  const queryClient = createQueryClient();
  onTestFinished(connectSession(queryClient));
  const defaults = queryClient.getDefaultOptions();
  // The retry stays, without its wait.
  queryClient.setDefaultOptions({ ...defaults, queries: { ...defaults.queries, retryDelay: 0 } });
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const view = render(
    <AppProviders i18n={i18n} queryClient={queryClient}>
      <RouterProvider router={router} />
    </AppProviders>,
  );

  return { ...view, user, router, queryClient };
}
