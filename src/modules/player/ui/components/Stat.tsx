interface StatProps {
  readonly value: string;
  readonly label: string;
}

export function Stat({ value, label }: StatProps) {
  return (
    <p>
      <span className="block text-lg font-bold">{value}</span>
      <span className="block text-sm text-muted">{label}</span>
    </p>
  );
}
