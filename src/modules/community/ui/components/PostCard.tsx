import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { Post } from '#/modules/community/domain/post';
import { PostDate } from '#/modules/community/ui/components/PostDate';

interface PostCardProps {
  readonly post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const { t } = useTranslation('community');
  const { id, author, title, body, build, commentCount, createdAt } = post;

  return (
    <article className="flex items-start gap-4 border-t border-line py-6 sm:gap-6">
      {build && (
        // The icon is 120px wide: any larger and it blurs.
        <img
          src={build.champion.imageUrl}
          alt=""
          width={120}
          height={120}
          loading="lazy"
          className="size-16 shrink-0 border-b-4 border-accent sm:size-[120px]"
        />
      )}
      <div className="min-w-0 flex-1">
        {build && (
          <p lang="en" className="text-sm font-bold text-accent uppercase">
            {build.champion.name}
          </p>
        )}
        <h2 className="text-3xl wrap-anywhere sm:text-4xl">
          <Link to={`/community/${id}`} className="block min-h-11 py-1 hover:text-accent">
            {title}
          </Link>
        </h2>
        <p className="flex flex-wrap gap-x-3 text-sm wrap-anywhere text-muted">
          <span>
            {t(($) => $.post.by)} {author.username}
          </span>
          <PostDate date={createdAt} />
          <span>{t(($) => $.commentCount, { count: commentCount })}</span>
        </p>
        {build && (
          <ul aria-label={t(($) => $.post.items)} className="mt-3 grid max-w-65 grid-cols-6 gap-1">
            {build.items.map((item) => (
              <li key={item.id}>
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  lang="en"
                  width={64}
                  height={64}
                  loading="lazy"
                  className="aspect-square h-auto w-full"
                />
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 line-clamp-3 wrap-anywhere whitespace-pre-wrap">{body}</p>
      </div>
    </article>
  );
}
