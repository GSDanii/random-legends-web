import { riotIdText } from '#/modules/player/domain/match-detail';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { useRiotMatches } from '#/modules/player/hooks/use-riot-matches';
import { PlayerHero } from '#/modules/player/ui/components/PlayerHero';

interface AccountHeroProps {
  readonly account: RiotAccount;
  readonly title: string;
}

// Shows the champion of the latest match, taken from the list that the profile opens with.
export function AccountHero({ account, title }: AccountHeroProps) {
  const champion = useRiotMatches(account, 'ranked').matches?.[0]?.champion ?? null;

  return (
    <PlayerHero champion={champion}>
      <h1 className="text-sm font-semibold tracking-normal text-accent">{title}</h1>
      <p className="display-title font-extrabold wrap-anywhere">{riotIdText(account)}</p>
    </PlayerHero>
  );
}
