import { useTranslation } from 'react-i18next';
import { participantNumberOf } from '#/modules/player/domain/match-detail';
import { riotIdText } from '#/modules/player/domain/riot-account';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { useParticipant } from '#/modules/player/hooks/use-participant';
import { BackLink } from '#/modules/player/ui/components/BackLink';
import { DeadEnd } from '#/shared/ui/DeadEnd';
import { League } from '#/modules/player/ui/components/League';
import { NoRiotAccount } from '#/modules/player/ui/components/NoRiotAccount';
import { ParticipantMatches } from '#/modules/player/ui/components/ParticipantMatches';
import { RivalHero } from '#/modules/player/ui/components/RivalHero';
import { matchPath } from '#/modules/player/ui/paths';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { retryAfterOf } from '#/shared/domain/retry-after-of';
import { useDocumentTitle } from '#/shared/hooks/use-document-title';
import { Container } from '#/shared/ui/Container';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';

interface PlayerPageProps {
  readonly account: RiotAccount;
  readonly matchId: string;
  readonly playerNumber: string;
}

export function PlayerPage({ account, matchId, playerNumber }: PlayerPageProps) {
  const { t } = useTranslation('player');
  const { t: tShared } = useTranslation();
  const number = participantNumberOf(playerNumber);
  const { participant, error, retry } = useParticipant(account, matchId, number);
  const code = error ? errorCodeOf(error) : null;
  useDocumentTitle(participant ? riotIdText(participant.riotId) : null);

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
  if (number === null || code === 'participant_not_found') {
    return (
      <DeadEnd
        title={tShared(($) => $.errors.participant_not_found)}
        to={matchPath(matchId)}
        linkLabel={t(($) => $.match.backToMatch)}
      />
    );
  }

  const content = () => {
    if (!participant) {
      return error ? (
        <ErrorState
          code={errorCodeOf(error)}
          retryAfterSeconds={retryAfterOf(error)}
          onRetry={retry}
        />
      ) : (
        <Spinner />
      );
    }
    return (
      <>
        <RivalHero
          account={account}
          matchId={matchId}
          number={number}
          riotId={participant.riotId}
        />
        <div className="grid gap-6 full:grid-cols-[20rem_minmax(0,1fr)] full:items-start">
          <League entries={participant.league} error={null} onRetry={retry} headingLevel={2} />
          <ParticipantMatches account={account} matchId={matchId} number={number} />
        </div>
      </>
    );
  };

  return (
    <Container>
      <BackLink to={matchPath(matchId)}>{t(($) => $.match.backToMatch)}</BackLink>
      {content()}
    </Container>
  );
}
