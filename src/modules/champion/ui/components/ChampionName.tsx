interface ChampionNameProps {
  readonly name: string;
}

export function ChampionName({ name }: ChampionNameProps) {
  return (
    <div className="@container">
      <h1
        lang="en"
        className="fit-name"
        // The room of two more letters: short names with wide ones would overflow.
        style={{ '--name-length': Math.max(name.length, 4) + 2 }}
      >
        {name}
      </h1>
    </div>
  );
}
