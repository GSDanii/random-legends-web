import { useTranslation } from 'react-i18next';
import { teamsOf, type Participant } from '#/modules/player/domain/match-detail';

interface MatchLineupProps {
  readonly participants: readonly Participant[];
}

export function MatchLineup({ participants }: MatchLineupProps) {
  const { t } = useTranslation('player');
  const teams = teamsOf(participants);

  // Modes with many small teams do not fit on the side of a card.
  if (teams.length !== 2) return null;

  return (
    <div className="hidden grid-cols-2 gap-x-3 nav:grid">
      {teams.map(({ team, isYours, participants: members }) => (
        <ul
          key={team}
          aria-label={t(($) => (isYours ? $.match.yourTeam : $.match.enemyTeam))}
          className="flex flex-col gap-1"
        >
          {members.map(({ number, champion, riotId, isYou }) => (
            <li key={number} className="flex w-27 items-center gap-1.5 text-xs">
              {champion ? (
                <img src={champion.imageUrl} alt="" className="size-5 shrink-0 rounded-[5px]" />
              ) : (
                <span aria-hidden="true" className="size-5 shrink-0 rounded-[5px] bg-raised" />
              )}
              <span className={`truncate ${isYou ? 'font-bold text-fg' : 'text-muted'}`}>
                {riotId?.gameName ?? t(($) => (isYou ? $.match.you : $.match.hiddenShort))}
              </span>
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}
