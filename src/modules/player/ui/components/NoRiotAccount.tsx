import { useTranslation } from 'react-i18next';
import { DeadEnd } from '#/modules/player/ui/components/DeadEnd';

export function NoRiotAccount() {
  const { t } = useTranslation('player');

  return (
    <DeadEnd
      title={t(($) => $.account.title)}
      description={t(($) => $.match.unlinked)}
      to="/profile"
      linkLabel={t(($) => $.match.back)}
    />
  );
}
