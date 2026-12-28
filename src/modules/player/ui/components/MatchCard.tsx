import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { clockOf, isPosition, modeOf, resultOf, type Match } from '#/modules/player/domain/match';
import { Kda } from '#/modules/player/ui/components/Kda';
import { MatchItems } from '#/modules/player/ui/components/MatchItems';
import { BACKGROUNDS, FRAMES, TEXTS } from '#/modules/player/ui/components/result-styles';
import { useLanguage } from '#/shared/hooks/use-language';

interface MatchCardProps {
  readonly match: Match;
  readonly to?: string | undefined;
}

export function MatchCard({ match, to }: MatchCardProps) {
  const { t } = useTranslation('player');
  const { language } = useLanguage();
  const { champion, position, startedAt, minions } = match;
  const result = resultOf(match);
  const mode = modeOf(match.queueId);
  const frame = `size-16 shrink-0 border-2 ${FRAMES[result]}`;
  const name = champion?.name ?? t(($) => $.matches.unknownChampion);

  return (
    <li
      className={`relative flex gap-3 border border-line bg-linear-to-r to-panel p-3 ${BACKGROUNDS[result]}`}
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
          <p className="font-bold">
            {to === undefined ? (
              name
            ) : (
              // The stretched pseudo-element makes the whole card open the match.
              <Link to={to} className="after:absolute after:inset-0 hover:underline">
                {name}
              </Link>
            )}
          </p>
          <div className="flex flex-wrap gap-x-6">
            <Kda stats={match} />
            <p>
              <span className="block text-lg font-bold">{minions}</span>
              <span className="block text-sm text-muted">
                {t(($) => $.matches.minions, { count: minions })}
              </span>
            </p>
          </div>
        </div>
        <MatchItems
          items={match.items}
          className="grid shrink-0 grid-cols-[repeat(4,2rem)] grid-rows-[repeat(2,2rem)] gap-1"
          iconClassName="size-8"
        />
      </div>
    </li>
  );
}
