import { useTranslation } from 'react-i18next';
import { Link, NavLink } from 'react-router';
import { Container } from '#/shared/ui/Container';
import { LanguageSelector } from '#/shared/ui/LanguageSelector';

interface HeaderProps {
  readonly overlay: boolean;
}

const navClassName = ({ isActive }: { readonly isActive: boolean }): string =>
  `flex min-h-11 items-center text-sm font-semibold hover:text-accent ${isActive ? 'underline decoration-accent decoration-2 underline-offset-8' : ''}`;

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
          <Link to="/" className="font-display text-2xl font-black text-accent sm:mr-auto">
            {t(($) => $.app.name)}
          </Link>
          <nav
            aria-label={t(($) => $.nav.label)}
            className="order-last flex w-full gap-6 sm:order-0 sm:w-auto"
          >
            <NavLink to="/random-build" className={navClassName}>
              {t(($) => $.nav.randomBuild)}
            </NavLink>
            <NavLink to="/champions" className={navClassName}>
              {t(($) => $.nav.champions)}
            </NavLink>
          </nav>
          <LanguageSelector />
        </div>
      </Container>
    </header>
  );
}
