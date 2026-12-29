import { hashKey, useMutation, useQueryClient } from '@tanstack/react-query';
import type { RiotAccount, RiotAccountInput } from '#/modules/player/domain/riot-account';
import {
  accountKey,
  allMatchDetailsKey,
  allMatchesKey,
  identityOf,
  leaguesKey,
} from '#/modules/player/hooks/query-keys';
import { linkRiotAccount } from '#/modules/player/infra/player-repository';
import { useSessionId } from '#/shared/hooks/use-session-id';

export function useLinkRiotAccount(onLinked: () => void) {
  const queryClient = useQueryClient();
  const sessionId = useSessionId();
  const { mutate, isPending } = useMutation({
    mutationFn: linkRiotAccount,
    networkMode: 'always',
    // The session that asked: a late answer never touches another one.
    onMutate: () => ({ sessionId }),
    onSuccess: async (_data, _account, started) => {
      const queryKey = accountKey(started.sessionId);
      // Emptied first: if it cannot be read again, the previous account must not stay on screen.
      await queryClient.resetQueries({ queryKey, exact: true });
      const current = queryClient.getQueryData<RiotAccount | null>(queryKey);
      const identity = current ? hashKey([identityOf(current)]) : null;
      const readKeys = [
        leaguesKey(started.sessionId),
        allMatchesKey(started.sessionId),
        allMatchDetailsKey(started.sessionId),
      ];
      for (const readKey of readKeys) {
        queryClient.removeQueries({
          queryKey: readKey,
          predicate: (query) => hashKey([query.queryKey[readKey.length]]) !== identity,
        });
      }
      // Here and not in mutate(): the form may be gone once the account has been read.
      onLinked();
    },
  });

  return {
    link: (account: RiotAccountInput, onError: (error: Error) => void): void => {
      mutate(account, { onError });
    },
    isPending,
  };
}
