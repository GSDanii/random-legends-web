import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { clockOf, isPosition, modeOf, resultOf, type Match } from '#/modules/player/domain/match';
import {
  killParticipationOf,
  teamsOf,
  type MatchDetail,
} from '#/modules/player/domain/match-detail';
import { highlightsOf, perMinute } from '#/modules/player/domain/match-highlights';
import { Kda } from '#/modules/player/ui/components/Kda';
import { MatchItems } from '#/modules/player/ui/components/MatchItems';
import { MatchLineup } from '#/modules/player/ui/components/MatchLineup';
import { BACKGROUNDS, RINGS, TEXTS } from '#/modules/player/ui/components/result-styles';
import { Stat } from '#/modules/player/ui/components/Stat';
import { useLanguage } from '#/shared/hooks/use-language';
import { Tag } from '#/shared/ui/Tag';

interface MatchCardProps {
  readonly match: Match;
  readonly to?: string;
  // Everyone who played it. The card is complete without it, so it can come later or never.
  readonly detail?: MatchDetail | undefined;
}

export function MatchCard({ match, to, detail }: MatchCardProps) {
  const { t } = useTranslation('player');
  const { language } = useLanguage();
  const { champion, position, startedAt, minions, durationSeconds } = match;
  const result = resultOf(match);
  const mode = modeOf(match.queueId);
  const icon = `size-13 shrink-0 rounded-lg bg-raised ring-2 nav:size-16 ${RINGS[result]}`;
  const name = champion?.name ?? t(($) => $.matches.unknownChampion);
  const participants = detail?.participants ?? [];
  const player = participants.find(({ isYou }) => isYou);
  const teamKills = teamsOf(participants).find(({ isYours }) => isYours)?.kills ?? 0;
  const participation = player ? killParticipationOf(player, teamKills) : null;
  const highlights = player && result !== 'remake' ? highlightsOf(player, participants) : [];
  const number = new Intl.NumberFormat(language);
  const percent = new Intl.NumberFormat(language, { style: 'percent', maximumFractionDigits: 0 });

  return (
    <li
      className={`relative flex items-start gap-3 rounded-lg border-l-4 bg-linear-to-r to-panel to-70% p-3 transition nav:gap-4 nav:p-4 ${to === undefined ? '' : 'hover:brightness-125'} ${BACKGROUNDS[result]}`}
    >
      {champion ? (
        <img src={champion.imageUrl} alt="" className={icon} />
      ) : (
        <span aria-hidden="true" className={icon} />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <div className="leading-snug">
          <p className="flex flex-wrap items-baseline gap-x-2 text-base font-bold">
            <span className={TEXTS[result]}>{t(($) => $.results[result])}</span>
            <span className="wrap-anywhere">
              {to === undefined ? (
                name
              ) : (
                // The stretched pseudo-element makes the whole card open the match.
                <Link to={to} className="after:absolute after:inset-0 hover:underline">
                  {name}
                </Link>
              )}
            </span>
          </p>
          <p className="flex flex-wrap gap-x-1.5 text-sm text-muted tabular-nums *:not-last:after:ml-1.5 *:not-last:after:content-['·']">
            <span>{t(($) => $.modes[mode])}</span>
            {position !== null && isPosition(position) && (
              <span>{t(($) => $.positions[position])}</span>
            )}
            <span>{clockOf(durationSeconds)}</span>
            <time dateTime={startedAt.toISOString()}>
              {new Intl.DateTimeFormat(language, {
                dateStyle: 'medium',
                timeStyle: 'short',
              }).format(startedAt)}
            </time>
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Kda stats={match} />
          {player && (
            <>
              <Stat
                value={number.format(perMinute(player.damage, durationSeconds))}
                label={t(($) => $.match.damagePerMinute)}
              />
              <Stat
                value={number.format(perMinute(player.gold, durationSeconds))}
                label={t(($) => $.match.goldPerMinute)}
              />
            </>
          )}
          <Stat value={String(minions)} label={t(($) => $.matches.minions, { count: minions })} />
          {participation !== null && (
            <Stat value={percent.format(participation)} label={t(($) => $.match.participation)} />
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <MatchItems
            items={match.items}
            className="flex flex-wrap gap-1.5"
            iconClassName="size-7 rounded-[7px]"
          />
          {highlights.length > 0 && (
            <p className="flex flex-wrap gap-1.5">
              {highlights.map((highlight) => (
                <Tag key={highlight} tone="gold">
                  {t(($) => $.highlights[highlight])}
                </Tag>
              ))}
            </p>
          )}
        </div>
      </div>
      <MatchLineup participants={participants} />
    </li>
  );
}
