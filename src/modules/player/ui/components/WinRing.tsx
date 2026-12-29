import { useLanguage } from '#/shared/hooks/use-language';

interface WinRingProps {
  readonly wins: number;
  readonly losses: number;
}

// Decorative: the wins and losses are always written next to it.
export function WinRing({ wins, losses }: WinRingProps) {
  const { language } = useLanguage();
  const games = wins + losses;
  const share = games === 0 ? 0 : wins / games;

  return (
    <div
      aria-hidden="true"
      className="grid size-18 shrink-0 place-items-center rounded-full"
      style={{
        background: `conic-gradient(var(--color-win) ${String(share * 100)}%, var(--color-lose) 0)`,
      }}
    >
      <span className="grid size-14.5 place-items-center rounded-full bg-panel font-bold tabular-nums">
        {new Intl.NumberFormat(language, { style: 'percent', maximumFractionDigits: 0 }).format(
          share,
        )}
      </span>
    </div>
  );
}
