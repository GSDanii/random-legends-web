import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import {
  killParticipationOf,
  riotIdText,
  type Participant,
} from '#/modules/player/domain/match-detail';
import { Kda } from '#/modules/player/ui/components/Kda';
import { MatchItems } from '#/modules/player/ui/components/MatchItems';
import { Stat } from '#/modules/player/ui/components/Stat';
import { participantPath } from '#/modules/player/ui/paths';
import { useLanguage } from '#/shared/hooks/use-language';

interface ParticipantRowProps {
  readonly matchId: string;
  readonly participant: Participant;
  readonly teamKills: number;
  readonly highestDamage: number;
}

export function ParticipantRow({
  matchId,
  participant,
  teamKills,
  highestDamage,
}: ParticipantRowProps) {
  const { t } = useTranslation('player');
  const { language } = useLanguage();
  const { champion, riotId, isYou, minions, gold, damage } = participant;
  const participation = killParticipationOf(participant, teamKills);
  const number = new Intl.NumberFormat(language);
  const frame = 'size-12 shrink-0 border border-line';

  const player = () => {
    if (isYou) {
      return (
        <>
          <span className="mr-2 font-bold text-accent">{t(($) => $.match.you)}</span>
          {riotId && <span>{riotIdText(riotId)}</span>}
        </>
      );
    }
    if (!riotId) return <span className="text-muted">{t(($) => $.match.hidden)}</span>;
    return (
      <Link
        to={participantPath(matchId, participant.number)}
        className="inline-block min-h-6 underline hover:text-accent"
      >
        {riotIdText(riotId)}
      </Link>
    );
  };

  return (
    <li
      className={`grid grid-cols-3 items-center gap-3 border bg-panel p-3 lg:grid-cols-[minmax(0,1fr)_8rem_6rem_4.5rem_6rem_4.5rem_8rem] xl:grid-cols-[minmax(0,1fr)_16rem_6rem_4.5rem_6rem_4.5rem_8rem] ${isYou ? 'border-accent' : 'border-line'}`}
    >
      <div className="col-span-3 flex min-w-0 items-center gap-3 lg:col-span-1">
        {champion ? (
          <img src={champion.imageUrl} alt="" className={frame} />
        ) : (
          <span aria-hidden="true" className={frame} />
        )}
        <div className="min-w-0 wrap-anywhere">
          <p className="font-bold">{champion?.name ?? t(($) => $.matches.unknownChampion)}</p>
          <p className="text-sm">{player()}</p>
        </div>
      </div>
      <div className="col-span-3 lg:col-span-1">
        <MatchItems
          items={participant.items}
          className="flex flex-wrap gap-1"
          iconClassName="size-7"
        />
      </div>
      <Kda stats={participant} />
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
      <div className="col-span-2 lg:col-span-1">
        <Stat value={number.format(damage)} label={t(($) => $.match.damage)} />
        <div aria-hidden="true" className="mt-1 h-1.5 bg-line">
          <div
            data-testid="damage-bar"
            className="h-full bg-accent"
            style={{
              width: `${String(highestDamage === 0 ? 0 : (damage / highestDamage) * 100)}%`,
            }}
          />
        </div>
      </div>
    </li>
  );
}
