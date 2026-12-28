import { useState } from 'react';
import type { MatchType } from '#/modules/player/domain/match';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { useRiotMatches } from '#/modules/player/hooks/use-riot-matches';
import { AccountMatchCard } from '#/modules/player/ui/components/AccountMatchCard';
import { MatchList } from '#/modules/player/ui/components/MatchList';

interface AccountMatchesProps {
  readonly account: RiotAccount;
}

export function AccountMatches({ account }: AccountMatchesProps) {
  const [type, setType] = useState<MatchType>('ranked');
  const feed = useRiotMatches(account, type);

  return (
    <MatchList
      feed={feed}
      type={type}
      onTypeChange={setType}
      renderMatch={(match) => <AccountMatchCard key={match.id} account={account} match={match} />}
    />
  );
}
