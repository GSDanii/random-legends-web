import type { RouteObject } from 'react-router';
import { Layout } from '#/app/layout/Layout';
import { RouteErrorView } from '#/app/views/RouteErrorView';
import { Spinner } from '#/shared/ui/Spinner';

export const routes: RouteObject[] = [
  {
    path: '/',
    Component: Layout,
    ErrorBoundary: RouteErrorView,
    HydrateFallback: Spinner,
    children: [
      {
        // Errors of a page are shown inside the layout.
        ErrorBoundary: RouteErrorView,
        children: [
          {
            index: true,
            lazy: async () => {
              const { HomeView } = await import('#/app/views/HomeView');
              return { Component: HomeView };
            },
          },
          {
            path: '*',
            lazy: async () => {
              const { NotFoundView } = await import('#/app/views/NotFoundView');
              return { Component: NotFoundView };
            },
          },
        ],
      },
    ],
  },
];
