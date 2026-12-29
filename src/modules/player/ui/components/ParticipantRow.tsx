import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import {
  hasDetailsOf,
  killParticipationOf,
  runesSummaryOf,
  type Participant,
} from '#/modules/player/domain/match-detail';
import { riotIdText } from '#/modules/player/domain/riot-account';
import { ChampionPortrait } from '#/modules/player/ui/components/ChampionPortrait';
import { Kda } from '#/modules/player/ui/components/Kda';
import { MatchItems } from '#/modules/player/ui/components/MatchItems';
import { MatchLoadout } from '#/modules/player/ui/components/MatchLoadout';
import { ParticipantDetails } from '#/modules/player/ui/components/ParticipantDetails';
import { BARS } from '#/modules/player/ui/components/result-styles';
import { Stat } from '#/modules/player/ui/components/Stat';
import type { MatchResult } from '#/modules/player/domain/match';
import { participantPath } from '#/modules/player/ui/paths';
import { useLanguage } from '#/shared/hooks/use-language';
import { Icon } from '#/shared/ui/Icon';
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
  const championName = champion?.name ?? t(($) => $.matches.unknownChampion);
  const [isOpen, setIsOpen] = useState(false);
  const detailsId = useId();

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
      className={`grid grid-cols-[minmax(0,1.1fr)_minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1.35fr)] items-center gap-x-2 gap-y-2 rounded-md px-2 py-2.5 max-wide:items-start wide:grid-cols-[minmax(0,1fr)_8.5rem_5.5rem_4.5rem_5.5rem_3.5rem_5.5rem_2.25rem] wide:gap-x-3 full:grid-cols-[minmax(0,1fr)_15.75rem_5.5rem_5rem_6rem_4rem_7rem_2.25rem] ${isYou ? 'bg-accent/11' : 'hover:bg-raised max-wide:bg-background/40'}`}
    >
      <div className="col-span-3 flex min-w-0 items-center gap-2 nav:gap-3 wide:col-span-1">
        <ChampionPortrait champion={champion} level={participant.level} className="size-11" />
        <MatchLoadout
          spells={participant.spells}
          runes={runesSummaryOf(participant.runes)}
          iconClassName="size-5"
        />
        <div className="min-w-0 leading-snug wrap-anywhere">
          <p className="font-semibold">{player()}</p>
          <p className="text-sm text-muted">{championName}</p>
        </div>
      </div>
      <div className="col-span-3 row-start-2 wide:col-span-1 wide:row-start-auto">
        <MatchItems
          items={participant.items}
          className="flex flex-wrap gap-1"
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
      {hasDetailsOf(participant) && (
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={isOpen ? detailsId : undefined}
          aria-label={t(($) => $.match.details, {
            player: riotId ? riotIdText(riotId) : championName,
          })}
          className="col-start-4 row-start-2 flex size-9 items-center justify-center justify-self-end rounded-full bg-tint-hover text-on-tint transition hover:bg-vivid hover:text-on-vivid wide:col-start-8 wide:row-start-1"
          onClick={() => {
            setIsOpen(!isOpen);
          }}
        >
          <Icon name="chevron" className={`transition ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      )}
      {isOpen && (
        <div id={detailsId} className="col-span-full mt-1.5">
          <ParticipantDetails participant={participant} />
        </div>
      )}
    </li>
  );
}
