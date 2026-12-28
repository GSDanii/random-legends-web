import { useParams } from 'react-router';
import { LinkedAccount } from '#/modules/player/ui/components/LinkedAccount';
import { PlayerPage } from '#/modules/player/ui/components/PlayerPage';

export function RivalView() {
  const { matchId = '', number = '' } = useParams();

  return (
    <LinkedAccount>
      {(account) => <PlayerPage account={account} matchId={matchId} playerNumber={number} />}
    </LinkedAccount>
  );
}
