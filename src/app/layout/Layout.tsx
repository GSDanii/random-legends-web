import { useTranslation } from 'react-i18next';
import { Outlet, useMatch } from 'react-router';
import { Footer } from '#/app/layout/Footer';
import { Header } from '#/app/layout/Header';
import { useFocusOnNavigation } from '#/shared/hooks/use-focus-on-navigation';

export function Layout() {
  const { t } = useTranslation();
  const main = useFocusOnNavigation<HTMLElement>();
  // The home artwork runs under the header.
  const isHome = useMatch('/') !== null;

  return (
    <div className="relative flex min-h-screen flex-col">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-20 focus:bg-accent focus:px-4 focus:py-3 focus:font-bold focus:text-on-accent"
      >
        {t(($) => $.layout.skipToContent)}
      </a>
      <Header overlay={isHome} />
      <main id="content" ref={main} tabIndex={-1} className="grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
