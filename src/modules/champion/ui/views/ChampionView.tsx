import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { isChampionId } from '#/modules/champion/domain/champion';
import { useChampion } from '#/modules/champion/hooks/use-champion';
import { ChampionComparison } from '#/modules/champion/ui/components/ChampionComparison';
import { ChampionName } from '#/modules/champion/ui/components/ChampionName';
import { ChampionNotFound } from '#/modules/champion/ui/components/ChampionNotFound';
import { FavouriteButton } from '#/modules/champion/ui/components/FavouriteButton';
import { SkinGallery } from '#/modules/champion/ui/components/SkinGallery';
import { Tips } from '#/modules/champion/ui/components/Tips';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { useDocumentTitle } from '#/shared/hooks/use-document-title';
import { Container } from '#/shared/ui/Container';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';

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
      <div className="grid items-start gap-10 pt-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="min-w-0">
          <ChampionName name={champion.name} />
          <p className="text-lg text-muted">
            <span lang="en">{champion.title}</span>
            {'. '}
            {champion.tags.map((tag) => t(($) => $.tags[tag])).join(', ')}
          </p>
          {/* The key forgets the error of another champion. */}
          <div className="mt-4">
            <FavouriteButton key={champion.id} champion={champion} />
          </div>
          <Link
            to={`/community?champion=${champion.id}`}
            className="mt-2 inline-flex min-h-11 items-center font-semibold underline hover:text-accent"
          >
            {t(($) => $.detail.posts, { name: champion.name })}
          </Link>
          <dl className="mt-4 flex gap-8">
            <div>
              <dt className="text-sm text-muted">{t(($) => $.detail.resource)}</dt>
              <dd lang={champion.resource === null ? undefined : 'en'} className="font-bold">
                {champion.resource ?? t(($) => $.detail.noResource)}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted">{t(($) => $.detail.difficulty)}</dt>
              <dd className="font-bold">
                {t(($) => $.detail.difficultyValue, { value: champion.difficulty })}
              </dd>
            </div>
          </dl>
          <h2 className="mt-6 mb-2 text-2xl">{t(($) => $.detail.lore)}</h2>
          <p lang="en">{champion.lore}</p>
          <Tips title={t(($) => $.detail.allyTips)} tips={champion.allyTips} />
          <Tips title={t(($) => $.detail.enemyTips)} tips={champion.enemyTips} />
        </div>
        {/* The key restarts the gallery for each champion. */}
        <div className="order-first min-w-0">
          <SkinGallery key={champion.id} skins={champion.skins} />
        </div>
      </div>
      <ChampionComparison key={champion.id} champion={champion} />
    </Container>
  );
}
