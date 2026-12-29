import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import {
  accountKey,
  allMatchDetailsKey,
  allMatchesKey,
  leaguesKey,
  riotKey,
} from '#/modules/player/hooks/query-keys';
import { unlinkRiotAccount } from '#/modules/player/infra/player-repository';
import { useSessionId } from '#/shared/hooks/use-session-id';

export function useUnlinkRiotAccount(onUnlinked: () => void) {
  const queryClient = useQueryClient();
  const sessionId = useSessionId();
  const { mutate, isPending, error } = useMutation({
    mutationFn: unlinkRiotAccount,
    networkMode: 'always',
    onMutate: () => ({ sessionId }),
    onSuccess: async (_data, _variables, started) => {
      await queryClient.cancelQueries({ queryKey: riotKey(started.sessionId) });
      // The updater never creates the query: it is gone if the session has closed.
      queryClient.setQueryData<RiotAccount | null>(
        accountKey(started.sessionId),
        (current) => current && null,
      );
      queryClient.removeQueries({ queryKey: leaguesKey(started.sessionId) });
      queryClient.removeQueries({ queryKey: allMatchesKey(started.sessionId) });
      queryClient.removeQueries({ queryKey: allMatchDetailsKey(started.sessionId) });
      onUnlinked();
    },
  });

  return {
    unlink: (): void => {
      mutate();
    },
    isPending,
    error,
  };
}
