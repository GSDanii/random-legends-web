import { useTranslation } from 'react-i18next';
import { useChampionArt } from '#/modules/champion/hooks/use-champion-art';
import { clockOf, modeOf, resultOf } from '#/modules/player/domain/match';
import {
  highestDamageOf,
  teamsOf,
  type MatchDetail,
  type Team,
} from '#/modules/player/domain/match-detail';
import { TEXTS } from '#/modules/player/ui/components/result-styles';
import { TeamSection } from '#/modules/player/ui/components/TeamSection';
import { useDocumentTitle } from '#/shared/hooks/use-document-title';
import { useLanguage } from '#/shared/hooks/use-language';
import { Banner } from '#/shared/ui/Banner';

interface ScoreboardProps {
  readonly match: MatchDetail;
}

export function Scoreboard({ match }: ScoreboardProps) {
  const { t } = useTranslation('player');
  const { language } = useLanguage();
  const { participants, startedAt } = match;
  const you = participants.find((participant) => participant.isYou);
  const result = you ? resultOf(you) : null;
  const title = result ? t(($) => $.results[result]) : t(($) => $.match.title);
  const mode = modeOf(match.queueId);
  const modeName = t(($) => $.modes[mode]);
  const teams = teamsOf(participants);
  const highestDamage = highestDamageOf(participants);
  useDocumentTitle(`${title} · ${modeName}`);
  const art = useChampionArt(you?.champion?.id ?? null);

  const teamTitle = ({ isYours }: Team, index: number) => {
    if (teams.length > 2) return t(($) => $.match.team, { number: index + 1 });
    return isYours ? t(($) => $.match.yourTeam) : t(($) => $.match.enemyTeam);
  };

  return (
    <>
      <Banner art={art}>
        <header className="flex flex-wrap items-center gap-4">
          {you?.champion && (
            <img
              src={you.champion.imageUrl}
              alt={you.champion.name}
              className="size-15 shrink-0 rounded-xl nav:size-19"
            />
          )}
          <div className="min-w-0">
            <h1 className={TEXTS[result ?? 'remake']}>{title}</h1>
            <p className="flex flex-wrap gap-x-2 text-muted *:not-last:after:ml-2 *:not-last:after:content-['·']">
              <span>{modeName}</span>
              <span>{clockOf(match.durationSeconds)}</span>
              <time dateTime={startedAt.toISOString()}>
                {new Intl.DateTimeFormat(language, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                }).format(startedAt)}
              </time>
            </p>
          </div>
        </header>
      </Banner>
      {teams.map((team, index) => (
        <TeamSection
          key={team.team}
          matchId={match.id}
          team={team}
          title={teamTitle(team, index)}
          highestDamage={highestDamage}
        />
      ))}
    </>
  );
}
