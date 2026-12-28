interface TipsProps {
  readonly title: string;
  readonly tips: readonly string[];
}

export function Tips({ title, tips }: TipsProps) {
  if (tips.length === 0) return null;

  return (
    <section className="panel">
      <h2 className="mb-2">{title}</h2>
      <ul lang="en" className="flex list-disc flex-col gap-1.5 pl-5 marker:text-accent">
        {tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
    </section>
  );
}
