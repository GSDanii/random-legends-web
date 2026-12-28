import { useTranslation } from 'react-i18next';
import type { Match } from '#/modules/player/domain/match';
import { recentFormOf } from '#/modules/player/domain/recent-form';
import { WinRing } from '#/modules/player/ui/components/WinRing';
import { useLanguage } from '#/shared/hooks/use-language';

interface RecentFormPanelProps {
  readonly matches: readonly Match[];
}

export function RecentFormPanel({ matches }: RecentFormPanelProps) {
  const { t } = useTranslation('player');
  const { language } = useLanguage();
  const form = recentFormOf(matches);

  if (!form) return null;
  const { games, wins, losses, kda, champions } = form;

  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-10 gap-y-5 panel bg-linear-to-r from-tint to-panel">
      <div className="flex items-center gap-4">
        <WinRing wins={wins} losses={losses} />
        <div className="leading-snug">
          <p className="text-sm text-muted">{t(($) => $.form.games, { count: games })}</p>
          <p className="flex flex-wrap gap-x-2.5 text-lg font-bold">
            <span className="text-win">{t(($) => $.form.won, { count: wins })}</span>
            <span className="text-lose">{t(($) => $.form.lost, { count: losses })}</span>
          </p>
        </div>
      </div>
      <div className="leading-snug">
        <p className="text-sm text-muted">{t(($) => $.form.kda)}</p>
        <p className="text-2xl font-bold text-accent tabular-nums">
          {kda === null
            ? t(($) => $.form.noDeaths)
            : new Intl.NumberFormat(language, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }).format(kda)}
        </p>
      </div>
      {champions.length > 0 && (
        <ul
          aria-label={t(($) => $.form.champions)}
          className="flex flex-wrap gap-x-5 gap-y-3 full:ml-auto"
        >
          {champions.map(({ champion, games: played, wins: won }) => (
            <li key={champion.id} className="flex items-center gap-2.5">
              <img src={champion.imageUrl} alt={champion.name} className="size-11 rounded-full" />
              <p className="text-sm leading-snug">
                <span className="block font-semibold">
                  {t(($) => $.form.played, { count: played })}
                </span>
                <span className="block text-muted">{t(($) => $.form.won, { count: won })}</span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
