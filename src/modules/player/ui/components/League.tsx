import { useTranslation } from 'react-i18next';
import { isTier, QUEUES, type LeagueEntry } from '#/modules/player/domain/league';
import type { RiotAccount } from '#/modules/player/domain/riot-account';
import { useRiotLeague } from '#/modules/player/hooks/use-riot-league';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { retryAfterOf } from '#/shared/domain/retry-after-of';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';

interface LeagueProps {
  readonly account: RiotAccount;
}

export function League({ account }: LeagueProps) {
  const { t } = useTranslation('player');
  const { entries, error, retry } = useRiotLeague(account);

  const rank = ({ tier, division, points, wins, losses }: LeagueEntry) => {
    const name = isTier(tier) ? t(($) => $.tiers[tier]) : tier;
    return (
      <>
        <p className="flex flex-wrap items-baseline gap-x-3">
          <span className="font-display text-4xl font-black">
            {division === null ? name : `${name} ${division}`}
          </span>
          <span className="font-bold">{t(($) => $.league.points, { count: points })}</span>
        </p>
        <div aria-hidden="true" className="my-2 flex h-1.5 bg-line">
          <span className="bg-win" style={{ flexGrow: wins }} />
          <span className="bg-lose" style={{ flexGrow: losses }} />
        </div>
        <p className="flex flex-wrap justify-between gap-x-3 text-sm text-muted">
          <span>{t(($) => $.league.wins, { count: wins })}</span>
          <span>{t(($) => $.league.losses, { count: losses })}</span>
        </p>
      </>
    );
  };

  const content = () => {
    if (!entries) {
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
      <ul className="grid gap-3 md:grid-cols-2">
        {QUEUES.map((queue) => {
          const entry = entries.find((candidate) => candidate.queue === queue);
          return (
            <li key={queue} className="border border-line bg-panel p-4">
              <p className="text-sm text-muted">{t(($) => $.league.queues[queue])}</p>
              {entry ? (
                rank(entry)
              ) : (
                <p className="font-display text-4xl font-black text-muted">
                  {t(($) => $.league.unranked)}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div>
      <h3 className="mb-3 text-2xl">{t(($) => $.league.title)}</h3>
      {content()}
    </div>
  );
}
