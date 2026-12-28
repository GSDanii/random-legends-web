import type { ReactNode } from 'react';
import { Link } from 'react-router';

interface HomeFeatureProps {
  readonly to: string;
  readonly title: string;
  readonly description: string;
  readonly sample: ReactNode;
}

export function HomeFeature({ to, title, description, sample }: HomeFeatureProps) {
  return (
    <Link to={to} className="flex flex-col gap-2 panel transition-colors hover:bg-raised">
      <div aria-hidden="true" className="mb-2.5 flex h-37 flex-col justify-center gap-2">
        {sample}
      </div>
      <h2>{title}</h2>
      <p className="text-muted">{description}</p>
    </Link>
  );
}
