import { skipToken, useQuery } from '@tanstack/react-query';
import { getCurrentUser } from '#/modules/auth/infra/auth-repository';
import { PRIVATE_KEY } from '#/shared/domain/private-key';
import { useSessionId } from '#/shared/hooks/use-session-id';

export function useCurrentUser() {
  const sessionId = useSessionId();

  return useQuery({
    queryKey: [PRIVATE_KEY, sessionId, 'user'],
    queryFn: sessionId === null ? skipToken : async ({ signal }) => await getCurrentUser(signal),
  });
}
