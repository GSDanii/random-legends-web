import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { totalGold, type Build } from '#/modules/build/domain/build';
import { useRandomBuild } from '#/modules/build/hooks/use-random-build';
import { ItemRow } from '#/modules/build/ui/components/ItemRow';
import { isChampionTag } from '#/modules/champion/domain/champion';
import { useChampion } from '#/modules/champion/hooks/use-champion';
import { ChampionName } from '#/modules/champion/ui/components/ChampionName';
import { TagFilter } from '#/modules/champion/ui/components/TagFilter';
import { toPostBuild } from '#/modules/community/domain/post';
import { useBuildDraft } from '#/modules/community/hooks/use-build-draft';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { useDocumentTitle } from '#/shared/hooks/use-document-title';
import { Button } from '#/shared/ui/Button';
import { ButtonLink } from '#/shared/ui/ButtonLink';
import { Container } from '#/shared/ui/Container';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';

export function RandomBuildView() {
  const { t, i18n } = useTranslation('build');
  const [params] = useSearchParams();
  const requested = params.get('tag') ?? '';
  const tag = isChampionTag(requested) ? requested : null;
  const { build, error, isDrawing, draw } = useRandomBuild(tag);
  const champion = useChampion(build?.champion.id ?? null);
  const splash = champion.data?.skins[0]?.splashUrl;
  const { attach } = useBuildDraft();
  const navigate = useNavigate();
  useDocumentTitle(t(($) => $.title));

  const publish = ({ champion: picked, boots, items }: Build): void => {
    attach(toPostBuild(picked, [boots, ...items]));
    void navigate('/community/new');
  };

  return (
    <Container>
      <div className="flex flex-col gap-4 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="font-display text-3xl font-black">{t(($) => $.title)}</p>
          {build && (
            <Button onClick={draw} aria-disabled={isDrawing}>
              {t(($) => $.another)}
            </Button>
          )}
        </div>
        <TagFilter selected={tag} toFor={(option) => (option === null ? '.' : `?tag=${option}`)} />
      </div>
      {error && <ErrorState code={errorCodeOf(error)} onRetry={draw} />}
      {!build && !error && <Spinner />}
      {!build && <h1 className="sr-only">{t(($) => $.title)}</h1>}
      {build && (
        <div className="grid lg:grid-cols-[1.35fr_1fr]">
          <div className="relative min-h-85 overflow-hidden bg-panel">
            {splash && (
              <img
                key={splash}
                src={splash}
                alt=""
                width={1215}
                height={717}
                className="absolute inset-0 size-full object-cover object-[50%_15%]"
              />
            )}
          </div>
          <div className="flex min-w-0 flex-col bg-panel p-5 sm:p-9">
            <div aria-live="polite">
              <ChampionName name={build.champion.name} />
              <p lang="en" className="text-muted">
                {build.champion.title}
              </p>
            </div>
            <ul aria-label={t(($) => $.items)} className="mt-5">
              {[build.boots, ...build.items].map((item, position) => (
                <ItemRow key={position} item={item} />
              ))}
            </ul>
            <p className="flex justify-between border-t border-line py-3 font-bold">
              <span>{t(($) => $.total)}</span>
              <span className="text-accent tabular-nums">
                {t(($) => $.gold, { gold: totalGold(build).toLocaleString(i18n.language) })}
              </span>
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Button
                onClick={() => {
                  publish(build);
                }}
              >
                {t(($) => $.publish)}
              </Button>
              <ButtonLink to={`/champions/${build.champion.id}`} variant="outline">
                {t(($) => $.champion)}
              </ButtonLink>
            </div>
          </div>
        </div>
      )}
    </Container>
  );
}
