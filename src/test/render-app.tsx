import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { AppProviders } from '#/app/AppProviders';
import { createQueryClient } from '#/app/create-query-client';
import { routes } from '#/app/routes';
import { createI18n } from '#/shared/i18n/create-i18n';

export async function renderApp(path = '/') {
  const user = userEvent.setup();
  const i18n = await createI18n();
  const view = render(
    <AppProviders i18n={i18n} queryClient={createQueryClient()}>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </AppProviders>,
  );

  return { ...view, user };
}
