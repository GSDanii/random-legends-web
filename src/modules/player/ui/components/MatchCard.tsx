import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import {
  clockOf,
  isPosition,
  modeOf,
  multiKillOf,
  perMinute,
  resultOf,
  type Match,
} from '#/modules/player/domain/match';
import { ChampionPortrait } from '#/modules/player/ui/components/ChampionPortrait';
import { Kda } from '#/modules/player/ui/components/Kda';
import { MatchItems } from '#/modules/player/ui/components/MatchItems';
import { MatchLineup } from '#/modules/player/ui/components/MatchLineup';
import { MatchLoadout } from '#/modules/player/ui/components/MatchLoadout';
import { BACKGROUNDS, RINGS, TEXTS } from '#/modules/player/ui/components/result-styles';
import { Stat } from '#/modules/player/ui/components/Stat';
import { useLanguage } from '#/shared/hooks/use-language';
import { Tag } from '#/shared/ui/Tag';

interface MatchCardProps {
  readonly match: Match;
  readonly to?: string;
  readonly showsTeams?: boolean;
}

export function MatchCard({ match, to, showsTeams = false }: MatchCardProps) {
  const { t } = useTranslation('player');
  const { language } = useLanguage();
  const { champion, position, startedAt, minions, durationSeconds, highlights } = match;
  const { visionScore, killParticipation } = match;
  const result = resultOf(match);
  const mode = modeOf(match.queueId);
  const multiKill = multiKillOf(match);
  const name = champion?.name ?? t(($) => $.matches.unknownChampion);
  const number = new Intl.NumberFormat(language);
  const percent = new Intl.NumberFormat(language, { style: 'percent', maximumFractionDigits: 0 });

  return (
    <li
      className={`relative flex items-start gap-3 rounded-lg border-l-4 bg-linear-to-r to-panel to-70% p-3 transition nav:gap-4 nav:p-4 ${to === undefined ? '' : 'hover:brightness-125'} ${BACKGROUNDS[result]}`}
    >
      <div className="flex shrink-0 flex-col gap-3 nav:flex-row nav:gap-2">
        <ChampionPortrait
          champion={champion}
          level={match.level}
          className={`size-13 ring-2 nav:size-16 ${RINGS[result]}`}
        />
        <MatchLoadout
          spells={match.spells}
          runes={match.runes}
          iconClassName="size-6 nav:size-7.5"
        />
      </div>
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
        <div className="flex flex-wrap gap-x-6 gap-y-2 nav:gap-x-3.5">
          <Kda stats={match} />
          <Stat
            value={number.format(perMinute(match.damage, durationSeconds))}
            label={t(($) => $.match.damagePerMinute)}
          />
          <Stat
            value={number.format(perMinute(match.gold, durationSeconds))}
            label={t(($) => $.match.goldPerMinute)}
          />
          <Stat value={String(minions)} label={t(($) => $.matches.minions, { count: minions })} />
          {visionScore !== null && (
            <Stat value={number.format(visionScore)} label={t(($) => $.matches.vision)} />
          )}
          {killParticipation !== null && (
            <Stat
              value={percent.format(killParticipation)}
              label={t(($) => $.match.participation)}
            />
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <MatchItems
            items={match.items}
            className="flex flex-wrap gap-1.5"
            iconClassName="size-7 rounded-[7px]"
          />
          {(multiKill !== null || highlights.length > 0) && (
            <p className="flex flex-wrap gap-1.5">
              {multiKill !== null && <Tag tone="accent">{t(($) => $.multiKills[multiKill])}</Tag>}
              {highlights.map((highlight) => (
                <Tag key={highlight} tone="gold">
                  {t(($) => $.highlights[highlight])}
                </Tag>
              ))}
            </p>
          )}
        </div>
      </div>
      {showsTeams && <MatchLineup lineup={match.lineup} />}
    </li>
  );
}
