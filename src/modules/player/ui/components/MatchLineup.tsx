import { useTranslation } from 'react-i18next';
import { lineupTeamsOf, type LineupPlayer } from '#/modules/player/domain/match';

interface MatchLineupProps {
  readonly lineup: readonly LineupPlayer[];
  // Whether they are your matches or those of another player.
  readonly isYours: boolean;
}

export function MatchLineup({ lineup, isYours }: MatchLineupProps) {
  const { t } = useTranslation('player');
  const ownTeam = t(($) => (isYours ? $.match.yourTeam : $.match.theirTeam));
  const otherTeam = t(($) => (isYours ? $.match.enemyTeam : $.match.opposingTeam));
  const teams = lineupTeamsOf(lineup);

  // Modes with many small teams do not fit on the side of a card.
  if (teams.length !== 2) return null;

  return (
    <div className="hidden grid-cols-2 gap-x-3 nav:grid">
      {teams.map(({ team, isOwners, players }) => (
        <ul key={team} aria-label={isOwners ? ownTeam : otherTeam} className="flex flex-col gap-1">
          {players.map(({ number, champion, riotId, isOwner }) => (
            <li key={number} className="flex w-27 items-center gap-1.5 text-xs">
              {champion ? (
                <img src={champion.imageUrl} alt="" className="size-5 shrink-0 rounded-[5px]" />
              ) : (
                <span aria-hidden="true" className="size-5 shrink-0 rounded-[5px] bg-raised" />
              )}
              <span className={`truncate ${isOwner ? 'font-bold text-fg' : 'text-muted'}`}>
                {riotId?.gameName ?? t(($) => (isOwner ? $.match.you : $.match.hiddenShort))}
              </span>
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}
