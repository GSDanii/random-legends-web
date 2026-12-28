import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export function useDocumentTitle(title: string | null): void {
  const { t } = useTranslation();
  const appName = t(($) => $.app.name);
  const appTitle = t(($) => $.app.title);

  useEffect(() => {
    if (title === null) return;
    document.title = `${title} · ${appName}`;
    return () => {
      document.title = appTitle;
    };
  }, [title, appName, appTitle]);
}
