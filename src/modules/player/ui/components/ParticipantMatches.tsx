import { useState } from 'react';
import type { MatchType } from '#/modules/player/domain/match';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { useParticipantMatches } from '#/modules/player/hooks/use-participant-matches';
import { MatchCard } from '#/modules/player/ui/components/MatchCard';
import { MatchList } from '#/modules/player/ui/components/MatchList';

interface ParticipantMatchesProps {
  readonly account: RiotAccount;
  readonly matchId: string;
  readonly number: number;
}

export function ParticipantMatches({ account, matchId, number }: ParticipantMatchesProps) {
  const [type, setType] = useState<MatchType>('ranked');
  const feed = useParticipantMatches(account, matchId, number, type);

  return (
    <MatchList
      feed={feed}
      type={type}
      onTypeChange={setType}
      renderMatch={(match) => <MatchCard key={match.id} match={match} />}
      headingLevel={2}
    />
  );
}
