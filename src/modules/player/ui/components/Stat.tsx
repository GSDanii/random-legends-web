interface StatProps {
  readonly value: string;
  readonly label: string;
}

export function Stat({ value, label }: StatProps) {
  return (
    <p className="leading-snug tabular-nums">
      <span className="block font-semibold">{value}</span>
      <span className="block text-sm wrap-anywhere hyphens-auto text-muted">{label}</span>
    </p>
  );
}
