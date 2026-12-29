import { useTranslation } from 'react-i18next';
import type { Champion } from '#/modules/champion/domain/champion';
import { STAT_NAMES } from '#/modules/champion/domain/champion-stats';

interface StatsTableProps {
  readonly champion: Champion;
  readonly rival: Champion | null;
}

export function StatsTable({ champion, rival }: StatsTableProps) {
  const { t, i18n } = useTranslation('champion');
  const champions = rival ? [champion, rival] : [champion];
  const format = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 3 });

  return (
    <table className="w-full text-left wrap-anywhere">
      <thead>
        <tr className="border-b border-line">
          <th scope="col" className="py-2">
            {t(($) => $.compare.stat)}
          </th>
          {champions.map(({ id, name }) => (
            <th
              key={id}
              scope="col"
              lang="en"
              className={`py-2 pl-3 text-right underline decoration-2 underline-offset-4 ${id === champion.id ? 'decoration-accent' : 'decoration-muted decoration-dashed'}`}
            >
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {STAT_NAMES.map((stat) => (
          <tr key={stat} className="border-b border-line">
            <th scope="row" className="py-2 font-normal text-muted">
              {t(($) => $.stats[stat])}
            </th>
            {champions.map(({ id, stats }) => (
              <td key={id} className="py-2 pl-3 text-right tabular-nums">
                {format.format(stats[stat])}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
