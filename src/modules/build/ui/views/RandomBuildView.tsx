import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { totalGold, type Build } from '#/modules/build/domain/build';
import { useRandomBuild } from '#/modules/build/hooks/use-random-build';
import { ItemRow } from '#/modules/build/ui/components/ItemRow';
import { isChampionTag } from '#/modules/champion/domain/champion';
import { useChampionArt } from '#/modules/champion/hooks/use-champion-art';
import { TagFilter } from '#/modules/champion/ui/components/TagFilter';
import { toPostBuild } from '#/modules/community/domain/post';
import { useBuildDraft } from '#/modules/community/hooks/use-build-draft';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { useDocumentTitle } from '#/shared/hooks/use-document-title';
import { Banner } from '#/shared/ui/Banner';
import { Button } from '#/shared/ui/Button';
import { ButtonLink } from '#/shared/ui/ButtonLink';
import { Container } from '#/shared/ui/Container';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Icon } from '#/shared/ui/Icon';
import { Spinner } from '#/shared/ui/Spinner';

export function RandomBuildView() {
  const { t, i18n } = useTranslation('build');
  const [params] = useSearchParams();
  const requested = params.get('tag') ?? '';
  const tag = isChampionTag(requested) ? requested : null;
  const { build, error, isDrawing, draw } = useRandomBuild(tag);
  const splash = useChampionArt(build?.champion.id ?? null);
  const { attach } = useBuildDraft();
  const navigate = useNavigate();
  useDocumentTitle(t(($) => $.title));

  const publish = ({ champion: picked, boots, items }: Build): void => {
    attach(toPostBuild(picked, [boots, ...items]));
    void navigate('/community/new');
  };

  return (
    <Container>
      {error && <ErrorState code={errorCodeOf(error)} onRetry={draw} />}
      {!build && !error && <Spinner />}
      {!build && <h1 className="sr-only">{t(($) => $.title)}</h1>}
      {build && (
        <Banner art={splash} isTall>
          <p className="text-sm font-semibold text-accent">{t(($) => $.title)}</p>
          <div aria-live="polite">
            <h1 lang="en" className="display-title wrap-anywhere">
              {build.champion.name}
            </h1>
            <p lang="en" className="mt-1 text-base text-muted">
              {build.champion.title}
            </p>
          </div>
          {/* The list below has the names. */}
          <div aria-hidden="true" className="flex flex-wrap gap-1.5">
            {[build.boots, ...build.items].map((item, position) => (
              <img key={position} src={item.imageUrl} alt="" className="size-11 rounded-md" />
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={draw} aria-disabled={isDrawing}>
              <Icon name="dice" />
              {t(($) => $.another)}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                publish(build);
              }}
            >
              {t(($) => $.publish)}
            </Button>
            <ButtonLink to={`/champions/${build.champion.id}`} variant="secondary">
              {t(($) => $.champion)}
            </ButtonLink>
          </div>
        </Banner>
      )}
      <TagFilter selected={tag} toFor={(option) => (option === null ? '.' : `?tag=${option}`)} />
      {build && (
        <div className="panel">
          <ul
            aria-label={t(($) => $.items)}
            className="grid gap-2 nav:grid-cols-2 wide:grid-cols-3"
          >
            {[build.boots, ...build.items].map((item, position) => (
              <ItemRow key={position} item={item} />
            ))}
          </ul>
          <p className="mt-3 flex justify-between border-t border-line pt-3 font-semibold">
            <span>{t(($) => $.total)}</span>
            <span className="text-accent tabular-nums">
              {t(($) => $.gold, { gold: totalGold(build).toLocaleString(i18n.language) })}
            </span>
          </p>
        </div>
      )}
    </Container>
  );
}
