import { Link } from 'react-router';

interface BackLinkProps {
  readonly to: string;
  readonly children: string;
}

export function BackLink({ to, children }: BackLinkProps) {
  return (
    <Link
      to={to}
      className="mt-2 inline-flex min-h-11 items-center font-semibold underline hover:text-accent"
    >
      {children}
    </Link>
  );
}
