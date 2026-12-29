import type { ReactNode } from 'react';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { useRiotAccount } from '#/modules/player/hooks/use-riot-account';
import { NoRiotAccount } from '#/modules/player/ui/components/NoRiotAccount';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { retryAfterOf } from '#/shared/domain/retry-after-of';
import { Container } from '#/shared/ui/Container';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';

interface LinkedAccountProps {
  readonly children: (account: RiotAccount) => ReactNode;
}

export function LinkedAccount({ children }: LinkedAccountProps) {
  const { data: account, error, refetch } = useRiotAccount();

  if (account === null) return <NoRiotAccount />;
  if (account) return children(account);
  return (
    <Container>
      {error ? (
        <ErrorState
          code={errorCodeOf(error)}
          retryAfterSeconds={retryAfterOf(error)}
          onRetry={() => void refetch()}
        />
      ) : (
        <Spinner />
      )}
    </Container>
  );
}
