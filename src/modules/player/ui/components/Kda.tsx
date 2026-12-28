import { useTranslation } from 'react-i18next';
import { kdaOf, type Match } from '#/modules/player/domain/match';
import { useLanguage } from '#/shared/hooks/use-language';

interface KdaProps {
  readonly stats: Pick<Match, 'kills' | 'deaths' | 'assists'>;
}

export function Kda({ stats }: KdaProps) {
  const { t } = useTranslation('player');
  const { language } = useLanguage();
  const kda = kdaOf(stats);

  return (
    <p>
      <span className="block text-lg font-bold">
        {kda === null
          ? t(($) => $.matches.perfect)
          : new Intl.NumberFormat(language, {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            }).format(kda)}{' '}
        <span className="text-sm text-muted">{t(($) => $.matches.kda)}</span>
      </span>
      <span className="block text-sm text-muted">
        {[stats.kills, stats.deaths, stats.assists].join(' / ')}
      </span>
    </p>
  );
}
