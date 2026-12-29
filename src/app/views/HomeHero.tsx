import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { HomeFan } from '#/app/views/HomeFan';
import { useRandomBuild } from '#/modules/build/hooks/use-random-build';
import { Button } from '#/shared/ui/Button';
import { ButtonLink } from '#/shared/ui/ButtonLink';
import { Icon } from '#/shared/ui/Icon';

export function HomeHero() {
  const { t } = useTranslation();
  const { discard } = useRandomBuild(null);
  const navigate = useNavigate();

  const roll = (): void => {
    discard();
    void navigate('/random-build');
  };

  return (
    <div className="grid items-center gap-2 py-2 wide:min-h-130 wide:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] wide:gap-8 wide:py-6">
      <div className="flex flex-col gap-5">
        <h1 className="display-title">{t(($) => $.home.headline)}</h1>
        <p className="max-w-[46ch] text-[1.0625rem] text-muted">{t(($) => $.home.pitch)}</p>
        <div className="flex flex-col gap-3 nav:flex-row">
          <Button isLarge onClick={roll}>
            <Icon name="dice" />
            {t(($) => $.home.roll)}
          </Button>
          <ButtonLink to="/champions" variant="secondary" isLarge>
            {t(($) => $.home.champions)}
          </ButtonLink>
        </div>
        <p className="text-sm text-muted">{t(($) => $.home.note)}</p>
      </div>
      <HomeFan />
    </div>
  );
}
