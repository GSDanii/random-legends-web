import { QueryClient } from '@tanstack/react-query';
import { isTransientError } from '#/shared/domain/is-transient-error';

export const createQueryClient = (): QueryClient =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        retry: (failureCount, error) => failureCount < 1 && isTransientError(error),
      },
      mutations: {
        retry: false,
      },
    },
  });
