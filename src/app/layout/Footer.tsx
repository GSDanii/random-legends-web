import { useTranslation } from 'react-i18next';
import { Container } from '#/shared/ui/Container';

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="mt-8 border-t border-line pb-4">
      <Container>
        <p lang="en" className="max-w-4xl text-sm text-muted">
          {t(($) => $.layout.riotNotice)}
        </p>
      </Container>
    </footer>
  );
}
