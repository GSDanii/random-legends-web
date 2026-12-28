import '@fontsource-variable/big-shoulders';
import '@fontsource-variable/public-sans';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { AppProviders } from '#/app/AppProviders';
import { connectSession } from '#/app/connect-session';
import { createQueryClient } from '#/app/create-query-client';
import { createAppI18n } from '#/app/i18n/create-app-i18n';
import { routes } from '#/app/routes';
import './styles.css';

const container = document.getElementById('root');
if (!container) throw new Error('Missing #root element');

const queryClient = createQueryClient();
connectSession(queryClient);

const i18n = await createAppI18n();

createRoot(container).render(
  <StrictMode>
    <AppProviders i18n={i18n} queryClient={queryClient}>
      <RouterProvider router={createBrowserRouter(routes)} />
    </AppProviders>
  </StrictMode>,
);
