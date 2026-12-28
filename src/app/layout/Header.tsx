import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Container } from '#/shared/ui/Container';
import { LanguageSelector } from '#/shared/ui/LanguageSelector';

export function Header() {
  const { t } = useTranslation();

  return (
    <header>
      <Container>
        <div className="flex items-center justify-between gap-6 py-4">
          <Link to="/" className="font-display text-2xl font-black text-accent">
            {t(($) => $.app.name)}
          </Link>
          <LanguageSelector />
        </div>
      </Container>
    </header>
  );
}
