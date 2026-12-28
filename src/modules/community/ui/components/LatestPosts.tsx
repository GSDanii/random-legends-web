import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { usePosts } from '#/modules/community/hooks/use-posts';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Icon } from '#/shared/ui/Icon';
import { Spinner } from '#/shared/ui/Spinner';

const SHOWN = 3;

export function LatestPosts() {
  const { t } = useTranslation('community');
  const posts = usePosts(null);
  const headingId = useId();

  const content = () => {
    if (!posts.items) {
      return posts.error ? (
        <ErrorState code={errorCodeOf(posts.error)} onRetry={posts.retry} />
      ) : (
        <Spinner />
      );
    }
    if (posts.items.length === 0) return <p className="text-muted">{t(($) => $.list.empty)}</p>;
    return (
      <ul className="-mx-2 flex flex-col gap-1">
        {posts.items.slice(0, SHOWN).map((post) => (
          <li key={post.id}>
            <Link
              to={`/community/${post.id}`}
              className="flex items-center gap-3 rounded-md p-2 hover:bg-raised"
            >
              {post.build ? (
                <img
                  src={post.build.champion.imageUrl}
                  alt=""
                  width={120}
                  height={120}
                  loading="lazy"
                  className="size-10 shrink-0 rounded-md"
                />
              ) : (
                <span className="grid size-10 shrink-0 place-items-center rounded-md bg-raised text-muted">
                  <Icon name="chat" />
                </span>
              )}
              <span className="min-w-0">
                <span className="line-clamp-2 font-semibold wrap-anywhere">{post.title}</span>
                <span className="flex flex-wrap gap-x-2 text-sm wrap-anywhere text-muted">
                  <span>{post.author.username}</span>
                  <span>{t(($) => $.commentCount, { count: post.commentCount })}</span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <section aria-labelledby={headingId} className="panel">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4">
        <h2 id={headingId}>{t(($) => $.list.latest)}</h2>
        <Link to="/community" className="text-link text-sm text-muted">
          {t(($) => $.list.showAll)}
        </Link>
      </div>
      {content()}
    </section>
  );
}
