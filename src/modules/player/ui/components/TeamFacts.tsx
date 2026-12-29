import { useTranslation } from 'react-i18next';
import type { Team } from '#/modules/player/domain/match-detail';

interface TeamFactsProps {
  readonly team: Team;
}

export function TeamFacts({ team: { objectives, bans } }: TeamFactsProps) {
  const { t } = useTranslation('player');
  if (objectives.length === 0 && bans.length === 0) return null;

  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-6 gap-y-2.5 px-2 text-sm">
      {objectives.length > 0 && (
        <ul
          aria-label={t(($) => $.match.objectives)}
          className="flex flex-wrap gap-x-4 gap-y-1 text-muted tabular-nums"
        >
          {objectives.map(({ objective, count }) => (
            <li key={objective}>
              {t(($) => $.objectives[objective])} <strong className="text-fg">{count}</strong>
            </li>
          ))}
        </ul>
      )}
      {bans.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 wide:ml-auto">
          <span aria-hidden="true" className="text-muted">
            {t(($) => $.match.bans)}
          </span>
          <ul aria-label={t(($) => $.match.bans)} className="flex flex-wrap gap-1">
            {bans.map((champion, slot) => (
              // Both teams can ban the same champion, and an unknown one has no id.
              <li key={slot}>
                {champion ? (
                  <img
                    src={champion.imageUrl}
                    alt={champion.name}
                    title={champion.name}
                    className="size-7 rounded-[7px] opacity-75"
                  />
                ) : (
                  <span className="block size-7 rounded-[7px] bg-raised">
                    <span className="sr-only">{t(($) => $.matches.unknownChampion)}</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
