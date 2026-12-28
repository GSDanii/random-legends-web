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
            path: 'random-build',
            lazy: async () => {
              const { RandomBuildView } = await import('#/modules/build/ui/views/RandomBuildView');
              return { Component: RandomBuildView };
            },
          },
          {
            path: 'champions',
            lazy: async () => {
              const { ChampionsView } = await import('#/modules/champion/ui/views/ChampionsView');
              return { Component: ChampionsView };
            },
          },
          {
            path: 'champions/:id',
            lazy: async () => {
              const { ChampionView } = await import('#/modules/champion/ui/views/ChampionView');
              return { Component: ChampionView };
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
