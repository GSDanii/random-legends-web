import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { Team } from '#/modules/player/domain/match-detail';
import { ParticipantRow } from '#/modules/player/ui/components/ParticipantRow';
import { TeamFacts } from '#/modules/player/ui/components/TeamFacts';
import { TONES } from '#/modules/player/ui/components/result-styles';
import { Tag } from '#/shared/ui/Tag';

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
    <section aria-labelledby={headingId} className="panel px-2 py-3.5 nav:px-3.5">
      <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 px-2">
        <h2 id={headingId}>{title}</h2>
        <Tag tone={TONES[result]}>{t(($) => $.results[result])}</Tag>
        <p className="ml-auto text-muted tabular-nums">{[kills, deaths, assists].join(' / ')}</p>
      </div>
      <TeamFacts team={team} />
      <ul className="flex flex-col gap-0.5 max-wide:gap-2">
        {participants.map((participant) => (
          <ParticipantRow
            key={participant.number}
            matchId={matchId}
            participant={participant}
            result={result}
            teamKills={kills}
            highestDamage={highestDamage}
          />
        ))}
      </ul>
    </section>
  );
}
