import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { isChampionId } from '#/modules/champion/domain/champion';
import { useChampion } from '#/modules/champion/hooks/use-champion';
import { ChampionComparison } from '#/modules/champion/ui/components/ChampionComparison';
import { ChampionNotFound } from '#/modules/champion/ui/components/ChampionNotFound';
import { FavouriteButton } from '#/modules/champion/ui/components/FavouriteButton';
import { SkinGallery } from '#/modules/champion/ui/components/SkinGallery';
import { Tips } from '#/modules/champion/ui/components/Tips';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { useDocumentTitle } from '#/shared/hooks/use-document-title';
import { Banner } from '#/shared/ui/Banner';
import { Container } from '#/shared/ui/Container';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';
import { Tag } from '#/shared/ui/Tag';

export function ChampionView() {
  const { t } = useTranslation('champion');
  const { id = '' } = useParams();
  const { data: champion, error, refetch } = useChampion(id);
  useDocumentTitle(champion?.name ?? null);

  if (!isChampionId(id) || (error && errorCodeOf(error) === 'champion_not_found')) {
    return <ChampionNotFound />;
  }
  if (!champion) {
    return (
      <Container>
        {error ? (
          <ErrorState code={errorCodeOf(error)} onRetry={() => void refetch()} />
        ) : (
          <Spinner />
        )}
      </Container>
    );
  }

  return (
    <Container>
      <Banner art={champion.skins[0]?.splashUrl} isTall>
        <div>
          <h1 lang="en" className="display-title wrap-anywhere">
            {champion.name}
          </h1>
          <p lang="en" className="mt-1 text-base text-muted">
            {champion.title}
          </p>
        </div>
        <ul className="flex flex-wrap gap-2">
          {champion.tags.map((tag) => (
            <li key={tag}>
              <Tag>{t(($) => $.tags[tag])}</Tag>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {/* The key forgets the error of another champion. */}
          <FavouriteButton key={champion.id} champion={champion} />
          <Link to={`/community?champion=${champion.id}`} className="text-link">
            {t(($) => $.detail.posts, { name: champion.name })}
          </Link>
        </div>
      </Banner>
      <div className="grid items-start gap-5 wide:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-5">
          <div className="panel">
            <h2 className="mb-2">{t(($) => $.detail.lore)}</h2>
            <p lang="en">{champion.lore}</p>
            <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-2 border-t border-line pt-3">
              <div>
                <dt className="text-sm text-muted">{t(($) => $.detail.resource)}</dt>
                <dd lang={champion.resource === null ? undefined : 'en'} className="font-semibold">
                  {champion.resource ?? t(($) => $.detail.noResource)}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted">{t(($) => $.detail.difficulty)}</dt>
                <dd className="font-semibold tabular-nums">
                  {t(($) => $.detail.difficultyValue, { value: champion.difficulty })}
                </dd>
              </div>
            </dl>
          </div>
          <Tips title={t(($) => $.detail.allyTips)} tips={champion.allyTips} />
          <Tips title={t(($) => $.detail.enemyTips)} tips={champion.enemyTips} />
        </div>
        {/* The key restarts the gallery for each champion. */}
        <SkinGallery key={champion.id} skins={champion.skins} />
      </div>
      <ChampionComparison key={champion.id} champion={champion} />
    </Container>
  );
}
