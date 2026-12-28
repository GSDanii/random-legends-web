import { useTranslation } from 'react-i18next';
import { ButtonLink } from '#/shared/ui/ButtonLink';
import { Container } from '#/shared/ui/Container';

export function PostNotFound() {
  const { t } = useTranslation('community');

  return (
    <Container>
      <div className="flex flex-col items-start gap-6 py-12">
        <h1 className="text-6xl">{t(($) => $.post.notFound)}</h1>
        <ButtonLink to="/community">{t(($) => $.post.back)}</ButtonLink>
      </div>
    </Container>
  );
}
