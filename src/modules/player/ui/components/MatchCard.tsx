import { useTranslation } from 'react-i18next';
import {
  isPosition,
  kdaOf,
  modeOf,
  resultOf,
  type Match,
  type MatchResult,
} from '#/modules/player/domain/match';
import { useLanguage } from '#/shared/hooks/use-language';

interface MatchCardProps {
  readonly match: Match;
}

const BACKGROUNDS: Record<MatchResult, string> = {
  win: 'from-win/15',
  loss: 'from-lose/15',
  remake: 'from-line/50',
};

const FRAMES: Record<MatchResult, string> = {
  win: 'border-win',
  loss: 'border-lose',
  remake: 'border-line',
};

// The line colour is too dark for text, so a remake only takes it in its frame and background.
const TEXTS: Record<MatchResult, string> = {
  win: 'text-win',
  loss: 'text-lose',
  remake: 'text-muted',
};

const clockOf = (seconds: number): string =>
  `${String(Math.floor(seconds / 60))}:${String(seconds % 60).padStart(2, '0')}`;

export function MatchCard({ match }: MatchCardProps) {
  const { t } = useTranslation('player');
  const { language } = useLanguage();
  const { champion, position, startedAt, kills, deaths, assists, minions } = match;
  const result = resultOf(match);
  const mode = modeOf(match.queueId);
  const kda = kdaOf(match);
  const frame = `size-16 shrink-0 border-2 ${FRAMES[result]}`;

  return (
    <li
      className={`flex gap-3 border border-line bg-linear-to-r to-panel p-3 ${BACKGROUNDS[result]}`}
    >
      {champion ? (
        <img src={champion.imageUrl} alt="" className={frame} />
      ) : (
        <span aria-hidden="true" className={frame} />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span className={`font-display text-2xl font-black ${TEXTS[result]}`}>
              {t(($) => $.results[result])}
            </span>
            <span className="flex flex-wrap gap-x-2 text-sm text-muted *:not-first:before:mr-2 *:not-first:before:content-['·']">
              <span>{t(($) => $.modes[mode])}</span>
              {position !== null && isPosition(position) && (
                <span>{t(($) => $.positions[position])}</span>
              )}
              <span>{clockOf(match.durationSeconds)}</span>
              <time dateTime={startedAt.toISOString()}>
                {new Intl.DateTimeFormat(language, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                }).format(startedAt)}
              </time>
            </span>
          </p>
          <p className="font-bold">{champion?.name ?? t(($) => $.matches.unknownChampion)}</p>
          <div className="flex flex-wrap gap-x-6">
            <p>
              <span className="block text-lg font-bold">
                {kda === null
                  ? t(($) => $.matches.perfect)
                  : new Intl.NumberFormat(language, {
                      minimumFractionDigits: 1,
                      maximumFractionDigits: 1,
                    }).format(kda)}{' '}
                <span className="text-sm text-muted">{t(($) => $.matches.kda)}</span>
              </span>
              <span className="block text-sm text-muted">
                {[kills, deaths, assists].join(' / ')}
              </span>
            </p>
            <p>
              <span className="block text-lg font-bold">{minions}</span>
              <span className="block text-sm text-muted">
                {t(($) => $.matches.minions, { count: minions })}
              </span>
            </p>
          </div>
        </div>
        <ul
          aria-label={t(($) => $.matches.items)}
          className="grid shrink-0 grid-cols-[repeat(4,2rem)] grid-rows-[repeat(2,2rem)] gap-1"
        >
          {match.items.map(
            (item, slot) =>
              item.imageUrl !== null && (
                // The same item can fill several slots.
                <li key={slot}>
                  <img src={item.imageUrl} alt={item.name ?? ''} className="size-8" />
                </li>
              ),
          )}
        </ul>
      </div>
    </li>
  );
}
