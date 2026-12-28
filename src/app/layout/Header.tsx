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
        <div className="flex flex-wrap items-center justify-between gap-x-6 py-4">
          <Link to="/" className="font-display text-2xl font-black text-accent md:mr-auto">
            {t(($) => $.app.name)}
          </Link>
          <div className="order-last flex w-full min-w-0 items-center gap-4 md:order-0 md:w-auto md:gap-6">
            <nav aria-label={t(($) => $.nav.label)} className="flex shrink-0 gap-4 md:gap-6">
              <NavLink to="/random-build" className={navClassName}>
                {t(($) => $.nav.randomBuild)}
              </NavLink>
              <NavLink to="/champions" className={navClassName}>
                {t(($) => $.nav.champions)}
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
