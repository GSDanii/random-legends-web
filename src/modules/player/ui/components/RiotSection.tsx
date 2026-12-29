import { useId, useRef, type ReactNode } from 'react';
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

interface RiotSectionProps {
  // Follows the matches, or sits next to them where there is room.
  readonly children: ReactNode;
}

export function RiotSection({ children }: RiotSectionProps) {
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
        <div className="flex flex-col gap-4 panel">
          <p>{t(($) => $.account.unlinked)}</p>
          <RiotAccountForm onLinked={focusHeading} />
        </div>
      );
    }
    return (
      <div className="panel">
        <RiotAccountSummary account={account} onDone={focusHeading} />
      </div>
    );
  };

  return (
    <div
      className={`grid gap-6 ${account ? 'full:grid-cols-[20rem_minmax(0,1fr)] full:grid-rows-[auto_1fr]' : ''}`}
    >
      <div className="flex flex-col gap-6">
        <section aria-labelledby={headingId}>
          <h2 id={headingId} ref={heading} tabIndex={-1} className="mb-3 text-xl">
            {t(($) => $.account.title)}
          </h2>
          {content()}
        </section>
        {account && <AccountLeague account={account} />}
      </div>
      {account && (
        <div className="min-w-0 full:col-start-2 full:row-span-2 full:row-start-1">
          <AccountMatches account={account} />
        </div>
      )}
      <div className="flex flex-col gap-6">{children}</div>
    </div>
  );
}
