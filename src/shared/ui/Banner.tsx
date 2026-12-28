import type { ReactNode } from 'react';

interface BannerProps {
  readonly art: string | undefined;
  // A tall banner shows the artwork in full; a short one keeps it behind the text.
  readonly isTall?: boolean;
  readonly children: ReactNode;
}

export function Banner({ art, isTall = false, children }: BannerProps) {
  return (
    <div
      className={`relative flex overflow-hidden rounded-xl bg-linear-to-br from-tint to-panel ${isTall ? 'items-end nav:min-h-105' : ''}`}
    >
      {art !== undefined && (
        <img
          key={art}
          src={art}
          alt=""
          className={`absolute inset-0 size-full object-cover object-[50%_20%] ${isTall ? 'max-nav:h-75' : 'mask-l-from-35% opacity-70 max-nav:opacity-35'}`}
        />
      )}
      {isTall && (
        <div
          aria-hidden="true"
          className="absolute inset-0 to-transparent max-nav:h-75 max-nav:bg-linear-to-t max-nav:from-panel max-nav:from-20% max-nav:to-70% nav:bg-linear-to-r nav:from-background/95 nav:via-background/65"
        />
      )}
      <div
        className={`relative w-full min-w-0 p-5 ${isTall ? 'flex flex-col gap-4 max-nav:pt-55 nav:p-8' : 'nav:p-7'}`}
      >
        {children}
      </div>
    </div>
  );
}
