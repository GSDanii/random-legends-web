export type ButtonVariant = 'primary' | 'secondary';

const base =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-md text-center font-semibold transition active:translate-y-px disabled:cursor-progress disabled:opacity-60 aria-disabled:cursor-progress aria-disabled:opacity-60';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-vivid text-on-vivid shadow-lg shadow-vivid/35 hover:brightness-105',
  secondary: 'bg-tint text-on-tint hover:bg-tint-hover',
};

export const buttonClassName = (variant: ButtonVariant, isLarge = false): string =>
  `${base} ${variants[variant]} ${isLarge ? 'min-h-13 px-6 text-base' : 'min-h-11 px-4.5'}`;
