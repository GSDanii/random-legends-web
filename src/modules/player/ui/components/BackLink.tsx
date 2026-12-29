import { Link } from 'react-router';

interface BackLinkProps {
  readonly to: string;
  readonly children: string;
}

export function BackLink({ to, children }: BackLinkProps) {
  return (
    <Link to={to} className="text-link self-start">
      {children}
    </Link>
  );
}
