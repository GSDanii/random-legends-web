import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { useRiotLeague } from '#/modules/player/hooks/use-riot-league';
import { League } from '#/modules/player/ui/components/League';

interface AccountLeagueProps {
  readonly account: RiotAccount;
}

export function AccountLeague({ account }: AccountLeagueProps) {
  const { entries, error, retry } = useRiotLeague(account);

  return <League entries={entries} error={error} onRetry={retry} />;
}
