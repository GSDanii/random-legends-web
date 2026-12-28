import { useTranslation } from 'react-i18next';
import { Outlet } from 'react-router';
import { Footer } from '#/app/layout/Footer';
import { Header } from '#/app/layout/Header';
import { useFocusOnNavigation } from '#/shared/hooks/use-focus-on-navigation';

export function Layout() {
  const { t } = useTranslation();
  const main = useFocusOnNavigation<HTMLElement>();

  return (
    <div className="relative flex min-h-screen flex-col max-nav:pb-[calc(4rem+env(safe-area-inset-bottom))]">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-30 focus:rounded-md focus:bg-vivid focus:px-4 focus:py-3 focus:font-bold focus:text-on-vivid"
      >
        {t(($) => $.layout.skipToContent)}
      </a>
      <Header />
      <main id="content" ref={main} tabIndex={-1} className="grow overflow-x-clip">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
