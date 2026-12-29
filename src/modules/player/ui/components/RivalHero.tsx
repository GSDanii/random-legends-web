import { riotIdText, type RiotId } from '#/modules/player/domain/riot-account';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { useParticipantMatches } from '#/modules/player/hooks/use-participant-matches';
import { PlayerHero } from '#/modules/player/ui/components/PlayerHero';

interface RivalHeroProps {
  readonly account: RiotAccount;
  readonly matchId: string;
  readonly number: number;
  readonly riotId: RiotId;
}

// Shows the champion of the latest match, taken from the list that the page opens with.
export function RivalHero({ account, matchId, number, riotId }: RivalHeroProps) {
  const { matches } = useParticipantMatches(account, matchId, number, 'ranked');

  return (
    <PlayerHero champion={matches?.[0]?.champion ?? null}>
      <h1 className="display-title font-extrabold wrap-anywhere">{riotIdText(riotId)}</h1>
    </PlayerHero>
  );
}
