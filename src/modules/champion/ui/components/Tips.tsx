interface TipsProps {
  readonly title: string;
  readonly tips: readonly string[];
}

export function Tips({ title, tips }: TipsProps) {
  if (tips.length === 0) return null;

  return (
    <section className="mt-6">
      <h2 className="mb-2 text-2xl">{title}</h2>
      <ul lang="en" className="list-disc pl-5">
        {tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
    </section>
  );
}
