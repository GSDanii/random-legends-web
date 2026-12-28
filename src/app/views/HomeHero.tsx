import { useTranslation } from 'react-i18next';
import { useRandomBuild } from '#/modules/build/hooks/use-random-build';
import { useChampion } from '#/modules/champion/hooks/use-champion';
import { ChampionName } from '#/modules/champion/ui/components/ChampionName';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { Button } from '#/shared/ui/Button';
import { ButtonLink } from '#/shared/ui/ButtonLink';
import { Container } from '#/shared/ui/Container';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';

export function HomeHero() {
  const { t } = useTranslation();
  const { build, error, isDrawing, draw } = useRandomBuild(null);
  const champion = useChampion(build?.champion.id ?? null);
  const splash = champion.data?.skins[0]?.splashUrl;

  if (!build) {
    return (
      <div className="min-h-[60vh] pt-36">
        <Container>
          <h1 className="text-6xl">{t(($) => $.app.name)}</h1>
          {error ? <ErrorState code={errorCodeOf(error)} onRetry={draw} /> : <Spinner />}
        </Container>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-[min(92vh,900px)] flex-col overflow-hidden">
      {splash && (
        <img
          key={splash}
          src={splash}
          alt=""
          width={1215}
          height={717}
          className="absolute inset-0 h-[88%] w-full animate-hero-in mask-b-from-45% object-cover object-[50%_15%]"
        />
      )}
      <div className="relative mt-auto pt-36 pb-16">
        <Container>
          <div aria-live="polite">
            <div key={build.champion.id} className="animate-hero-up">
              <ChampionName name={build.champion.name} />
            </div>
          </div>
          <div className="mt-2 grid items-end gap-8 md:grid-cols-[1fr_auto]">
            <div className="max-w-[44ch] text-lg">
              <p lang="en" className="mb-1 font-bold text-accent">
                {build.champion.title}
              </p>
              <p>{t(($) => $.home.pitch)}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink to="/random-build">{t(($) => $.home.viewBuild)}</ButtonLink>
              <Button variant="outline" onClick={draw} aria-disabled={isDrawing}>
                {t(($) => $.home.anotherChampion)}
              </Button>
            </div>
          </div>
          {error && <ErrorState code={errorCodeOf(error)} onRetry={draw} />}
        </Container>
      </div>
    </div>
  );
}
