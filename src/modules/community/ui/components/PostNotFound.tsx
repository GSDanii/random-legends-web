import { useTranslation } from 'react-i18next';
import { DeadEnd } from '#/shared/ui/DeadEnd';

export function PostNotFound() {
  const { t } = useTranslation('community');

  return (
    <DeadEnd title={t(($) => $.post.notFound)} to="/community" linkLabel={t(($) => $.post.back)} />
  );
}
