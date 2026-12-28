import type { ComponentPropsWithoutRef } from 'react';
import { buttonClassName, type ButtonVariant } from './button-class-name';

type ButtonProps = Omit<ComponentPropsWithoutRef<'button'>, 'className'> & {
  readonly variant?: ButtonVariant;
  readonly isLarge?: boolean;
};

export function Button({ variant = 'primary', isLarge, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={buttonClassName(variant, isLarge)} {...props} />;
}
