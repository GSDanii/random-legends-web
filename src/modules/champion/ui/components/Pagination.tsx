import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

interface PaginationProps {
  readonly page: number;
  readonly pageCount: number;
  readonly toFor: (page: number) => string;
}

const linkClassName =
  'flex min-h-11 min-w-11 items-center justify-center rounded-md bg-tint px-3 text-sm font-semibold text-on-tint tabular-nums hover:bg-tint-hover aria-current:bg-vivid aria-current:text-on-vivid';

export function Pagination({ page, pageCount, toFor }: PaginationProps) {
  const { t } = useTranslation('champion');

  const scrollToTop = (): void => {
    window.scrollTo(0, 0);
  };

  return (
    <nav aria-label={t(($) => $.pagination.label)}>
      <ul className="flex flex-wrap justify-center gap-2">
        {page > 1 && (
          <li>
            <Link to={toFor(page - 1)} onClick={scrollToTop} className={linkClassName}>
              {t(($) => $.pagination.previous)}
            </Link>
          </li>
        )}
        {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
          <li key={number}>
            <Link
              to={toFor(number)}
              onClick={scrollToTop}
              aria-label={t(($) => $.pagination.page, { page: number })}
              aria-current={number === page ? 'page' : undefined}
              className={linkClassName}
            >
              {number}
            </Link>
          </li>
        ))}
        {page < pageCount && (
          <li>
            <Link to={toFor(page + 1)} onClick={scrollToTop} className={linkClassName}>
              {t(($) => $.pagination.next)}
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
