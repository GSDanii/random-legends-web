import { useTranslation } from 'react-i18next';
import { DeadEnd } from '#/shared/ui/DeadEnd';

export function ChampionNotFound() {
  const { t } = useTranslation('champion');

  return (
    <DeadEnd
      title={t(($) => $.detail.notFound)}
      to="/champions"
      linkLabel={t(($) => $.detail.back)}
    />
  );
}
