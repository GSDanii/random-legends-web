import { useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useRiotAccount } from '#/modules/player/hooks/use-riot-account';
import { AccountLeague } from '#/modules/player/ui/components/AccountLeague';
import { AccountMatches } from '#/modules/player/ui/components/AccountMatches';
import { RiotAccountForm } from '#/modules/player/ui/components/RiotAccountForm';
import { RiotAccountSummary } from '#/modules/player/ui/components/RiotAccountSummary';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { retryAfterOf } from '#/shared/domain/retry-after-of';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';

export function RiotSection() {
  const { t } = useTranslation('player');
  const { data: account, error, refetch } = useRiotAccount();
  const heading = useRef<HTMLHeadingElement>(null);
  const headingId = useId();

  // What was pressed goes away when the account changes.
  const focusHeading = (): void => {
    heading.current?.focus();
  };

  const content = () => {
    if (account === undefined) {
      return error ? (
        <ErrorState
          code={errorCodeOf(error)}
          retryAfterSeconds={retryAfterOf(error)}
          onRetry={() => void refetch()}
        />
      ) : (
        <Spinner />
      );
    }
    if (account === null) {
      return (
        <div className="flex flex-col gap-4">
          <p>{t(($) => $.account.unlinked)}</p>
          <RiotAccountForm onLinked={focusHeading} />
        </div>
      );
    }
    return (
      <div className="flex flex-col gap-8">
        <RiotAccountSummary account={account} onDone={focusHeading} />
        <AccountLeague account={account} />
        <AccountMatches account={account} />
      </div>
    );
  };

  return (
    <section aria-labelledby={headingId} className="mt-10">
      <h2 id={headingId} ref={heading} tabIndex={-1} className="mb-4 text-4xl">
        {t(($) => $.account.title)}
      </h2>
      {content()}
    </section>
  );
}
