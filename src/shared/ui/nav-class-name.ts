export const navClassName = ({ isActive }: { readonly isActive: boolean }): string =>
  `flex min-h-11 items-center text-sm font-semibold hover:text-accent ${isActive ? 'underline decoration-accent decoration-2 underline-offset-8' : ''}`;
