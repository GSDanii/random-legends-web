import { useState } from 'react';
import type { MatchType } from '#/modules/player/domain/match';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { useRiotMatches } from '#/modules/player/hooks/use-riot-matches';
import { MatchList } from '#/modules/player/ui/components/MatchList';
import { matchPath } from '#/modules/player/ui/paths';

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
      linkTo={(match) => matchPath(match.id)}
    />
  );
}
