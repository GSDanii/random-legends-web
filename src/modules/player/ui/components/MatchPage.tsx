import { useTranslation } from 'react-i18next';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { useMatch } from '#/modules/player/hooks/use-match';
import { BackLink } from '#/modules/player/ui/components/BackLink';
import { DeadEnd } from '#/modules/player/ui/components/DeadEnd';
import { NoRiotAccount } from '#/modules/player/ui/components/NoRiotAccount';
import { Scoreboard } from '#/modules/player/ui/components/Scoreboard';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { retryAfterOf } from '#/shared/domain/retry-after-of';
import { Container } from '#/shared/ui/Container';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';

interface MatchPageProps {
  readonly account: RiotAccount;
  readonly matchId: string;
}

export function MatchPage({ account, matchId }: MatchPageProps) {
  const { t } = useTranslation('player');
  const { t: tShared } = useTranslation();
  const { match, error, retry } = useMatch(account, matchId);
  const code = error ? errorCodeOf(error) : null;

  if (code === 'riot_account_not_linked') return <NoRiotAccount />;
  if (code === 'match_not_found') {
    return (
      <DeadEnd
        title={tShared(($) => $.errors.match_not_found)}
        to="/profile"
        linkLabel={t(($) => $.match.back)}
      />
    );
  }

  const content = () => {
    if (match) return <Scoreboard match={match} />;
    return error ? (
      <ErrorState
        code={errorCodeOf(error)}
        retryAfterSeconds={retryAfterOf(error)}
        onRetry={retry}
      />
    ) : (
      <Spinner />
    );
  };

  return (
    <Container>
      <div className="mb-4">
        <BackLink to="/profile">{t(($) => $.match.back)}</BackLink>
      </div>
      {content()}
    </Container>
  );
}
