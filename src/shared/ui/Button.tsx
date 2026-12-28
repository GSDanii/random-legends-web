import type { ComponentPropsWithoutRef } from 'react';
import { buttonClassName, type ButtonVariant } from './button-class-name';

type ButtonProps = Omit<ComponentPropsWithoutRef<'button'>, 'className'> & {
  readonly variant?: ButtonVariant;
};

export function Button({ variant = 'primary', type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={buttonClassName(variant)} {...props} />;
}
