import type { ReactNode } from 'react';

interface ContainerProps {
  readonly children: ReactNode;
}

export function Container({ children }: ContainerProps) {
  return <div className="mx-auto w-full max-w-6xl px-5">{children}</div>;
}
