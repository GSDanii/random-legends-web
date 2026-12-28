export type ButtonVariant = 'primary' | 'outline';

const base =
  'inline-flex min-h-12 cursor-pointer items-center justify-center px-6 font-bold transition-colors active:translate-y-px disabled:cursor-progress disabled:opacity-60 aria-disabled:cursor-progress aria-disabled:opacity-60';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  outline: 'border-2 border-muted text-fg hover:border-fg hover:bg-fg hover:text-background',
};

export const buttonClassName = (variant: ButtonVariant): string => `${base} ${variants[variant]}`;
