import { useTranslation } from 'react-i18next';
import { DeadEnd } from '#/shared/ui/DeadEnd';

export function NotFoundView() {
  const { t } = useTranslation();

  return (
    <DeadEnd
      title={t(($) => $.notFound.title)}
      description={t(($) => $.notFound.description)}
      to="/"
      linkLabel={t(($) => $.notFound.backHome)}
    />
  );
}
