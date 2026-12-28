import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { Team } from '#/modules/player/domain/match-detail';
import { ParticipantRow } from '#/modules/player/ui/components/ParticipantRow';
import { TEXTS } from '#/modules/player/ui/components/result-styles';

interface TeamSectionProps {
  readonly matchId: string;
  readonly team: Team;
  readonly title: string;
  readonly highestDamage: number;
}

export function TeamSection({ matchId, team, title, highestDamage }: TeamSectionProps) {
  const { t } = useTranslation('player');
  const headingId = useId();
  const { result, kills, deaths, assists, participants } = team;

  return (
    <section aria-labelledby={headingId} className="mt-8">
      <div className="mb-3 flex flex-wrap items-baseline gap-x-4">
        <h2 id={headingId} className="text-4xl">
          {title}
        </h2>
        <p className={`font-display text-2xl font-black ${TEXTS[result]}`}>
          {t(($) => $.results[result])}
        </p>
        <p className="font-bold">{[kills, deaths, assists].join(' / ')}</p>
      </div>
      <ul className="flex flex-col gap-2">
        {participants.map((participant) => (
          <ParticipantRow
            key={participant.number}
            matchId={matchId}
            participant={participant}
            teamKills={kills}
            highestDamage={highestDamage}
          />
        ))}
      </ul>
    </section>
  );
}
