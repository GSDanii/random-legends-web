import { useTranslation } from 'react-i18next';
import { Link, NavLink } from 'react-router';
import { HeaderSearch } from '#/app/layout/HeaderSearch';
import { AccountNav } from '#/modules/auth/ui/components/AccountNav';
import { useSessionId } from '#/shared/hooks/use-session-id';
import { Icon, type IconName } from '#/shared/ui/Icon';
import { LanguageSelector } from '#/shared/ui/LanguageSelector';
import { navClassName } from '#/shared/ui/nav-class-name';

interface Destination {
  readonly to: string;
  readonly icon: IconName;
  readonly label: string;
}

export function Header() {
  const { t } = useTranslation();
  const isSignedIn = useSessionId() !== null;
  const destinations: readonly Destination[] = [
    { to: '/random-build', icon: 'dice', label: t(($) => $.nav.randomBuild) },
    { to: '/champions', icon: 'shield', label: t(($) => $.nav.champions) },
    { to: '/community', icon: 'chat', label: t(($) => $.nav.community) },
    ...(isSignedIn
      ? [{ to: '/profile', icon: 'user' as const, label: t(($) => $.nav.profile) }]
      : []),
  ];

  return (
    // A blurred header would become the box of the bottom bar, which is fixed to the screen.
    <header className="sticky top-0 z-10 border-b border-line bg-background nav:bg-background/85 nav:backdrop-blur-md">
      <div className="mx-auto flex max-w-310 items-center gap-2 px-3.5 py-2.5 nav:px-5 full:gap-5">
        <Link
          to="/"
          className="flex min-h-10 shrink-0 items-center gap-2 text-base font-bold tracking-tight whitespace-nowrap"
        >
          <span className="grid size-7 place-items-center rounded-sm bg-vivid text-on-vivid">
            <Icon name="shuffle" className="size-4" />
          </span>
          <span
            className={
              isSignedIn ? 'sr-only full:not-sr-only' : 'max-[23rem]:sr-only nav:max-wide:sr-only'
            }
          >
            {t(($) => $.app.name)}
          </span>
        </Link>
        <nav
          aria-label={t(($) => $.nav.label)}
          className="flex gap-0.5 max-nav:fixed max-nav:inset-x-0 max-nav:bottom-0 max-nav:z-20 max-nav:border-t max-nav:border-line max-nav:bg-panel max-nav:px-1 max-nav:pt-1.5 max-nav:pb-[max(0.375rem,env(safe-area-inset-bottom))]"
        >
          {destinations.map(({ to, icon, label }) => (
            <NavLink key={to} to={to} className={navClassName}>
              <Icon name={icon} className="nav:hidden full:block" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
          <HeaderSearch />
          <AccountNav />
          <LanguageSelector />
        </div>
      </div>
    </header>
  );
}
