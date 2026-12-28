import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

export function useFocusOnNavigation<T extends HTMLElement>() {
  const { pathname } = useLocation();
  const target = useRef<T>(null);
  const previousPathname = useRef(pathname);

  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    window.scrollTo(0, 0);
    target.current?.focus({ preventScroll: true });
  }, [pathname]);

  return target;
}
