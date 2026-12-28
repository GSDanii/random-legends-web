import { useTranslation } from 'react-i18next';
import type { Champion } from '#/modules/champion/domain/champion';
import { RADAR_STATS, toRadarRatio } from '#/modules/champion/domain/champion-stats';

interface StatsRadarProps {
  readonly champion: Champion;
  readonly rival: Champion | null;
}

const RADIUS = 95;
const RINGS = [0.33, 0.66, 1];

function pointAt(index: number, ratio: number): readonly [x: number, y: number] {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / RADAR_STATS.length;
  return [150 + Math.cos(angle) * RADIUS * ratio, 130 + Math.sin(angle) * RADIUS * ratio];
}

const polygonOf = (ratios: readonly number[]): string =>
  ratios.map((ratio, index) => pointAt(index, ratio).join()).join(' ');

const statsOf = ({ stats }: Champion): string =>
  polygonOf(RADAR_STATS.map((stat) => toRadarRatio(stat, stats[stat])));

const anchorOf = (x: number): 'start' | 'middle' | 'end' => {
  if (Math.abs(x - 150) < 1) return 'middle';
  return x > 150 ? 'start' : 'end';
};

export function StatsRadar({ champion, rival }: StatsRadarProps) {
  const { t } = useTranslation('champion');

  return (
    <svg
      viewBox="-110 0 520 262"
      role="img"
      aria-label={t(($) => $.compare.chart)}
      className="w-full"
    >
      {RINGS.map((ring) => (
        <polygon
          key={ring}
          points={polygonOf(RADAR_STATS.map(() => ring))}
          className="fill-none stroke-line"
        />
      ))}
      {rival && (
        <polygon
          points={statsOf(rival)}
          strokeWidth={2.5}
          strokeDasharray="6 4"
          className="fill-muted/20 stroke-muted"
        />
      )}
      <polygon
        points={statsOf(champion)}
        strokeWidth={2.5}
        className="fill-accent/30 stroke-accent"
      />
      {RADAR_STATS.map((stat, index) => {
        const [x, y] = pointAt(index, 1.17);
        return (
          <text
            key={stat}
            x={x}
            y={y + 4}
            textAnchor={anchorOf(x)}
            className="fill-muted text-base font-semibold sm:text-xs"
          >
            {t(($) => $.stats[stat])}
          </text>
        );
      })}
    </svg>
  );
}
