import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { killParticipationOf, type Participant } from '#/modules/player/domain/match-detail';
import { riotIdText } from '#/modules/player/domain/riot-account';
import { Kda } from '#/modules/player/ui/components/Kda';
import { MatchItems } from '#/modules/player/ui/components/MatchItems';
import { BARS } from '#/modules/player/ui/components/result-styles';
import { Stat } from '#/modules/player/ui/components/Stat';
import type { MatchResult } from '#/modules/player/domain/match';
import { participantPath } from '#/modules/player/ui/paths';
import { useLanguage } from '#/shared/hooks/use-language';
import { Tag } from '#/shared/ui/Tag';

interface ParticipantRowProps {
  readonly matchId: string;
  readonly participant: Participant;
  readonly result: MatchResult;
  readonly teamKills: number;
  readonly highestDamage: number;
}

export function ParticipantRow({
  matchId,
  participant,
  result,
  teamKills,
  highestDamage,
}: ParticipantRowProps) {
  const { t } = useTranslation('player');
  const { language } = useLanguage();
  const { champion, riotId, isYou, minions, gold, damage } = participant;
  const participation = killParticipationOf(participant, teamKills);
  const number = new Intl.NumberFormat(language);
  const icon = 'size-10.5 shrink-0 rounded-lg bg-raised';

  const player = () => {
    if (isYou) {
      return (
        <>
          <span className="mr-1.5 inline-flex align-middle">
            <Tag tone="accent">{t(($) => $.match.you)}</Tag>
          </span>
          {riotId && <span>{riotIdText(riotId)}</span>}
        </>
      );
    }
    if (!riotId) return <span className="text-muted">{t(($) => $.match.hidden)}</span>;
    return (
      <Link
        to={participantPath(matchId, participant.number)}
        className="inline-block min-h-6 underline underline-offset-3 hover:text-accent"
      >
        {riotIdText(riotId)}
      </Link>
    );
  };

  return (
    <li
      className={`grid grid-cols-[minmax(0,1.1fr)_minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1.35fr)] items-center gap-x-2 gap-y-2 rounded-md px-2 py-2.5 max-wide:items-start wide:grid-cols-[minmax(0,1fr)_8.5rem_5.5rem_4.5rem_5.5rem_3.5rem_6.5rem] wide:gap-x-3 full:grid-cols-[minmax(0,1fr)_14.5rem_5.5rem_5rem_6rem_4rem_8rem] ${isYou ? 'bg-accent/11' : 'hover:bg-raised max-wide:bg-background/40'}`}
    >
      <div className="col-span-3 flex min-w-0 items-center gap-3 wide:col-span-1">
        {champion ? (
          <img src={champion.imageUrl} alt="" className={icon} />
        ) : (
          <span aria-hidden="true" className={icon} />
        )}
        <div className="min-w-0 leading-snug wrap-anywhere">
          <p className="font-semibold">{player()}</p>
          <p className="text-sm text-muted">
            {champion?.name ?? t(($) => $.matches.unknownChampion)}
          </p>
        </div>
      </div>
      <div className="col-span-4 row-start-2 wide:col-span-1 wide:row-start-auto">
        <MatchItems
          items={participant.items}
          className="flex flex-wrap gap-1.5"
          iconClassName="size-7 rounded-[7px]"
        />
      </div>
      <div className="col-start-4 row-start-1 wide:col-start-auto wide:row-start-auto">
        <Kda stats={participant} />
      </div>
      <Stat
        value={number.format(minions)}
        label={t(($) => $.matches.minions, { count: minions })}
      />
      <Stat
        value={
          participation === null
            ? '—'
            : new Intl.NumberFormat(language, {
                style: 'percent',
                maximumFractionDigits: 0,
              }).format(participation)
        }
        label={t(($) => $.match.participation)}
      />
      <Stat value={number.format(gold)} label={t(($) => $.match.gold)} />
      <div className="relative max-wide:pb-2.5">
        <Stat value={number.format(damage)} label={t(($) => $.match.damage)} />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1.25 overflow-hidden rounded-full bg-hover wide:-bottom-2"
        >
          <div
            data-testid="damage-bar"
            className={`h-full rounded-full ${BARS[result]}`}
            style={{
              width: `${String(highestDamage === 0 ? 0 : (damage / highestDamage) * 100)}%`,
            }}
          />
        </div>
      </div>
    </li>
  );
}
