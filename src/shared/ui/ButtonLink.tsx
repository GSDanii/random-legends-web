import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { buttonClassName, type ButtonVariant } from './button-class-name';

interface ButtonLinkProps {
  readonly to: string;
  readonly variant?: ButtonVariant;
  readonly children: ReactNode;
}

export function ButtonLink({ to, variant = 'primary', children }: ButtonLinkProps) {
  return (
    <Link to={to} className={buttonClassName(variant)}>
      {children}
    </Link>
  );
}
