import { useTranslation } from 'react-i18next';
import { isTier, QUEUES, type LeagueEntry } from '#/modules/player/domain/league';
import { TIER_COLORS, UNRANKED } from '#/modules/player/ui/components/tier-colors';
import { WinRing } from '#/modules/player/ui/components/WinRing';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { retryAfterOf } from '#/shared/domain/retry-after-of';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';

interface LeagueProps {
  readonly entries: readonly LeagueEntry[] | undefined;
  readonly error: Error | null;
  readonly onRetry: () => void;
  readonly headingLevel?: 2 | 3;
}

const colorOf = (entry: Pick<LeagueEntry, 'tier'> | undefined): string =>
  entry && isTier(entry.tier) ? TIER_COLORS[entry.tier] : UNRANKED;

export function League({ entries, error, onRetry, headingLevel = 3 }: LeagueProps) {
  const { t } = useTranslation('player');
  const Title = headingLevel === 2 ? 'h2' : 'h3';

  const rank = ({ queue, tier, division, points, wins, losses }: LeagueEntry) => {
    const color = colorOf({ tier });
    const name = isTier(tier) ? t(($) => $.tiers[tier]) : tier;
    return (
      <>
        <WinRing wins={wins} losses={losses} />
        <div className="min-w-0 grow leading-snug">
          <p className="text-sm text-muted">{t(($) => $.league.queues[queue])}</p>
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-2xl font-extrabold tracking-tight" style={{ color }}>
              {division === null ? name : `${name} ${division}`}
            </span>
            <span className="text-muted">{t(($) => $.league.points, { count: points })}</span>
          </p>
          <p className="flex flex-wrap gap-x-3 text-sm text-muted tabular-nums">
            <span>{t(($) => $.league.wins, { count: wins })}</span>
            <span>{t(($) => $.league.losses, { count: losses })}</span>
          </p>
          {/* From Master up there are no divisions, so the points have no limit. */}
          {division !== null && (
            <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-hover">
              <div
                className="h-full rounded-full"
                style={{ width: `${String(Math.min(points, 100))}%`, background: color }}
              />
            </div>
          )}
        </div>
      </>
    );
  };

  const content = () => {
    if (!entries) {
      return error ? (
        <ErrorState
          code={errorCodeOf(error)}
          retryAfterSeconds={retryAfterOf(error)}
          onRetry={onRetry}
        />
      ) : (
        <Spinner />
      );
    }
    return (
      <ul className="grid gap-3 nav:grid-cols-2 full:grid-cols-1">
        {QUEUES.map((queue) => {
          const entry = entries.find((candidate) => candidate.queue === queue);
          return (
            <li
              key={queue}
              className="flex items-center gap-4 panel"
              style={{
                backgroundImage: `linear-gradient(135deg, color-mix(in srgb, ${colorOf(entry)} 24%, transparent), transparent 70%)`,
              }}
            >
              {entry ? (
                rank(entry)
              ) : (
                <div className="leading-snug">
                  <p className="text-sm text-muted">{t(($) => $.league.queues[queue])}</p>
                  <p className="text-xl font-bold text-muted">{t(($) => $.league.unranked)}</p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div>
      <Title className="mb-3 text-xl">{t(($) => $.league.title)}</Title>
      {content()}
    </div>
  );
}
