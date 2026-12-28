import { useParams } from 'react-router';
import { LinkedAccount } from '#/modules/player/ui/components/LinkedAccount';
import { MatchPage } from '#/modules/player/ui/components/MatchPage';

export function MatchView() {
  const { matchId = '' } = useParams();

  return (
    <LinkedAccount>{(account) => <MatchPage account={account} matchId={matchId} />}</LinkedAccount>
  );
}
