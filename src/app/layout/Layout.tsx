import { useTranslation } from 'react-i18next';
import { Outlet } from 'react-router';
import { Footer } from '#/app/layout/Footer';
import { Header } from '#/app/layout/Header';
import { useFocusOnNavigation } from '#/shared/hooks/use-focus-on-navigation';
import { Container } from '#/shared/ui/Container';

export function Layout() {
  const { t } = useTranslation();
  const main = useFocusOnNavigation<HTMLElement>();

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:bg-accent focus:px-4 focus:py-3 focus:font-bold focus:text-on-accent"
      >
        {t(($) => $.layout.skipToContent)}
      </a>
      <Header />
      <main id="content" ref={main} tabIndex={-1} className="grow">
        <Container>
          <Outlet />
        </Container>
      </main>
      <Footer />
    </div>
  );
}
