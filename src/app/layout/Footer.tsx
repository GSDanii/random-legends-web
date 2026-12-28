import { useTranslation } from 'react-i18next';
import { Container } from '#/shared/ui/Container';

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="mt-14 border-t border-line py-6">
      <Container>
        <p lang="en" className="max-w-3xl text-sm text-muted">
          {t(($) => $.layout.riotNotice)}
        </p>
      </Container>
    </footer>
  );
}
