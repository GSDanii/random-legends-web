import type { RouteObject } from 'react-router';
import { Layout } from '#/app/layout/Layout';
import { RouteErrorView } from '#/app/views/RouteErrorView';
import { RequireSession } from '#/modules/auth/ui/components/RequireSession';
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
            path: 'community',
            lazy: async () => {
              const { PostsView } = await import('#/modules/community/ui/views/PostsView');
              return { Component: PostsView };
            },
          },
          {
            path: 'community/:id',
            lazy: async () => {
              const { PostView } = await import('#/modules/community/ui/views/PostView');
              return { Component: PostView };
            },
          },
          {
            path: 'login',
            lazy: async () => {
              const { LoginView } = await import('#/modules/auth/ui/views/LoginView');
              return { Component: LoginView };
            },
          },
          {
            path: 'register',
            lazy: async () => {
              const { RegisterView } = await import('#/modules/auth/ui/views/RegisterView');
              return { Component: RegisterView };
            },
          },
          {
            Component: RequireSession,
            children: [
              {
                path: 'profile',
                lazy: async () => {
                  const { ProfileView } = await import('#/modules/auth/ui/views/ProfileView');
                  return { Component: ProfileView };
                },
              },
              {
                path: 'profile/matches/:matchId',
                lazy: async () => {
                  const { MatchView } = await import('#/modules/player/ui/views/MatchView');
                  return { Component: MatchView };
                },
              },
              {
                path: 'profile/matches/:matchId/players/:number',
                lazy: async () => {
                  const { RivalView } = await import('#/modules/player/ui/views/RivalView');
                  return { Component: RivalView };
                },
              },
              {
                path: 'community/new',
                lazy: async () => {
                  const { NewPostView } = await import('#/modules/community/ui/views/NewPostView');
                  return { Component: NewPostView };
                },
              },
              {
                path: 'community/:id/edit',
                lazy: async () => {
                  const { EditPostView } =
                    await import('#/modules/community/ui/views/EditPostView');
                  return { Component: EditPostView };
                },
              },
            ],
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
