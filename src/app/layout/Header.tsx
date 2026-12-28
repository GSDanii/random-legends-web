import { useTranslation } from 'react-i18next';
import { Link, NavLink } from 'react-router';
import { AccountNav } from '#/modules/auth/ui/components/AccountNav';
import { Container } from '#/shared/ui/Container';
import { LanguageSelector } from '#/shared/ui/LanguageSelector';
import { navClassName } from '#/shared/ui/nav-class-name';

interface HeaderProps {
  readonly overlay: boolean;
}

export function Header({ overlay }: HeaderProps) {
  const { t } = useTranslation();

  return (
    <header
      className={
        overlay ? 'absolute inset-x-0 top-0 z-10 bg-linear-to-b from-background/80' : undefined
      }
    >
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-x-4 py-4 lg:gap-x-6">
          <Link to="/" className="font-display text-2xl font-black text-accent lg:mr-auto">
            {t(($) => $.app.name)}
          </Link>
          <div className="order-last flex w-full min-w-0 flex-wrap items-center gap-x-4 lg:order-0 lg:w-auto lg:flex-nowrap lg:gap-6">
            <nav
              aria-label={t(($) => $.nav.label)}
              className="flex flex-wrap gap-x-4 lg:shrink-0 lg:gap-6"
            >
              <NavLink to="/random-build" className={navClassName}>
                {t(($) => $.nav.randomBuild)}
              </NavLink>
              <NavLink to="/champions" className={navClassName}>
                {t(($) => $.nav.champions)}
              </NavLink>
              <NavLink to="/community" className={navClassName}>
                {t(($) => $.nav.community)}
              </NavLink>
            </nav>
            <AccountNav />
          </div>
          <LanguageSelector />
        </div>
      </Container>
    </header>
  );
}
