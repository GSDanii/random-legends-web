import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { buttonClassName, type ButtonVariant } from './button-class-name';

interface ButtonLinkProps {
  readonly to: string;
  readonly variant?: ButtonVariant;
  readonly isLarge?: boolean;
  readonly onClick?: () => void;
  readonly children: ReactNode;
}

export function ButtonLink({
  to,
  variant = 'primary',
  isLarge,
  onClick,
  children,
}: ButtonLinkProps) {
  return (
    <Link to={to} onClick={onClick} className={buttonClassName(variant, isLarge)}>
      {children}
    </Link>
  );
}
