import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { isChampionId } from '#/modules/champion/domain/champion';
import { useChampion } from '#/modules/champion/hooks/use-champion';
import { useBuildDraft } from '#/modules/community/hooks/use-build-draft';
import { PostList } from '#/modules/community/ui/components/PostList';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { useDocumentTitle } from '#/shared/hooks/use-document-title';
import { ButtonLink } from '#/shared/ui/ButtonLink';
import { Container } from '#/shared/ui/Container';

export function PostsView() {
  const { t } = useTranslation('community');
  const [params] = useSearchParams();
  const requested = params.get('champion');
  const championId = requested !== null && isChampionId(requested) ? requested : null;
  const champion = useChampion(championId);
  const { discard } = useBuildDraft();
  useDocumentTitle(t(($) => $.list.title));

  const isUnknown =
    (requested !== null && championId === null) ||
    (champion.error !== null && errorCodeOf(champion.error) === 'champion_not_found');

  const showAll = (
    <Link to="/community" className="inline-flex min-h-11 items-center font-semibold underline">
      {t(($) => $.list.showAll)}
    </Link>
  );

  return (
    <Container>
      <div className="flex flex-wrap items-end justify-between gap-4 pt-4 pb-6">
        <h1 className="text-6xl sm:text-8xl">{t(($) => $.list.title)}</h1>
        {/* Writing from here starts clean: an earlier build must not slip in. */}
        <ButtonLink to="/community/new" onClick={discard}>
          {t(($) => $.list.write)}
        </ButtonLink>
      </div>
      {isUnknown ? (
        <div className="flex flex-col items-start gap-2 py-6">
          <p role="alert" className="text-lg">
            {t(($) => $.list.unknownChampion)}
          </p>
          {showAll}
        </div>
      ) : (
        <>
          {championId !== null && (
            <div className="flex flex-wrap items-center gap-x-4 border-l-4 border-accent bg-panel px-4 py-1">
              <p className="font-semibold">
                {t(($) => $.list.filtered)} <span lang="en">{champion.data?.name}</span>
              </p>
              {showAll}
            </div>
          )}
          <PostList key={championId} championId={championId} />
        </>
      )}
    </Container>
  );
}
