import { useTranslation } from 'react-i18next';
import { ButtonLink } from '#/shared/ui/ButtonLink';
import { Container } from '#/shared/ui/Container';

export function ChampionNotFound() {
  const { t } = useTranslation('champion');

  return (
    <Container>
      <div className="flex flex-col items-start gap-6 py-12">
        <h1 className="text-6xl">{t(($) => $.detail.notFound)}</h1>
        <ButtonLink to="/champions">{t(($) => $.detail.back)}</ButtonLink>
      </div>
    </Container>
  );
}
