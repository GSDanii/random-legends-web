import { useTranslation } from 'react-i18next';

export function Spinner() {
  const { t } = useTranslation();

  return (
    <div role="status" className="flex justify-center py-12">
      <span
        aria-hidden="true"
        className="size-9 animate-spin rounded-full border-4 border-line border-t-accent"
      />
      <span className="sr-only">{t(($) => $.common.loading)}</span>
    </div>
  );
}
