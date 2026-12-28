import type { Match } from '#/modules/player/domain/match';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { useMatch } from '#/modules/player/hooks/use-match';
import { MatchCard } from '#/modules/player/ui/components/MatchCard';
import { matchPath } from '#/modules/player/ui/paths';

interface AccountMatchCardProps {
  readonly account: RiotAccount;
  readonly match: Match;
}

export function AccountMatchCard({ account, match }: AccountMatchCardProps) {
  const { match: detail } = useMatch(account, match.id);

  return <MatchCard match={match} to={matchPath(match.id)} detail={detail} />;
}
