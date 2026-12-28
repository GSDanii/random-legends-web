import { useTranslation } from 'react-i18next';
import { useDocumentTitle } from '#/shared/hooks/use-document-title';
import { ButtonLink } from '#/shared/ui/ButtonLink';
import { Container } from '#/shared/ui/Container';

export function NotFoundView() {
  const { t } = useTranslation();
  useDocumentTitle(t(($) => $.notFound.title));

  return (
    <Container>
      <div className="flex flex-col items-start gap-6 py-12">
        <h1 className="text-6xl">{t(($) => $.notFound.title)}</h1>
        <p className="text-muted">{t(($) => $.notFound.description)}</p>
        <ButtonLink to="/">{t(($) => $.notFound.backHome)}</ButtonLink>
      </div>
    </Container>
  );
}
