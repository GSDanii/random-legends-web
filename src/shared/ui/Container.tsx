import type { ReactNode } from 'react';

interface ContainerProps {
  readonly children: ReactNode;
}

export function Container({ children }: ContainerProps) {
  return (
    <div className="mx-auto flex w-full max-w-310 flex-col gap-5 px-3.5 py-4 nav:px-5 nav:py-6">
      {children}
    </div>
  );
}
