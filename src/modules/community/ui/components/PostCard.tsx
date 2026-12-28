import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { Post } from '#/modules/community/domain/post';
import { PostDate } from '#/modules/community/ui/components/PostDate';
import { Icon } from '#/shared/ui/Icon';
import { Tag } from '#/shared/ui/Tag';

interface PostCardProps {
  readonly post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const { t } = useTranslation('community');
  const { id, author, title, body, build, commentCount, createdAt } = post;

  return (
    <article className="relative grid grid-cols-[auto_minmax(0,1fr)] gap-3 panel transition-colors hover:bg-raised nav:gap-4">
      {build ? (
        <img
          src={build.champion.imageUrl}
          alt=""
          width={120}
          height={120}
          loading="lazy"
          className="size-12 rounded-md nav:size-18 nav:rounded-lg"
        />
      ) : (
        <span className="grid size-12 place-items-center rounded-md bg-raised text-muted nav:size-18 nav:rounded-lg">
          <Icon name="chat" />
        </span>
      )}
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h2 className="min-w-0 wrap-anywhere">
            {/* The stretched pseudo-element makes the whole card open the post. */}
            <Link
              to={`/community/${id}`}
              className="inline-block min-h-6 after:absolute after:inset-0 after:rounded-lg hover:text-accent"
            >
              {title}
            </Link>
          </h2>
          {build && (
            <Tag>
              <span lang="en">{build.champion.name}</span>
            </Tag>
          )}
        </div>
        <p className="line-clamp-3 wrap-anywhere whitespace-pre-wrap text-muted">{body}</p>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          {build && (
            <ul aria-label={t(($) => $.post.items)} className="flex flex-wrap gap-1.5">
              {build.items.map((item) => (
                <li key={item.id}>
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    lang="en"
                    width={64}
                    height={64}
                    loading="lazy"
                    className="size-7 rounded-[7px]"
                  />
                </li>
              ))}
            </ul>
          )}
          <p className="ml-auto flex flex-wrap gap-x-3 text-sm wrap-anywhere text-muted">
            <span>
              {t(($) => $.post.by)} {author.username}
            </span>
            <PostDate date={createdAt} />
            <span>{t(($) => $.commentCount, { count: commentCount })}</span>
          </p>
        </div>
      </div>
    </article>
  );
}
