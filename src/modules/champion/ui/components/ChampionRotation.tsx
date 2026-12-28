import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useChampionRotation } from '#/modules/champion/hooks/use-champion-rotation';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { ErrorState } from '#/shared/ui/ErrorState';
import { Spinner } from '#/shared/ui/Spinner';

export function ChampionRotation() {
  const { t } = useTranslation('champion');
  const { data, error, refetch } = useChampionRotation();
  const headingId = useId();

  const content = () => {
    if (data) {
      return data.length === 0 ? (
        <p className="text-muted">{t(($) => $.rotation.empty)}</p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-3 nav:grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))]">
          {data.map((champion) => (
            <li key={champion.id}>
              <Link
                to={`/champions/${champion.id}`}
                className="group flex flex-col items-center gap-1.5 rounded-lg text-center text-sm font-medium text-muted hover:text-fg"
              >
                <img
                  src={champion.imageUrl}
                  alt=""
                  width={120}
                  height={120}
                  loading="lazy"
                  className="aspect-square h-auto w-full rounded-lg transition-transform group-hover:-translate-y-0.5"
                />
                <span lang="en" className="w-full wrap-anywhere">
                  {champion.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      );
    }
    if (error) return <ErrorState code={errorCodeOf(error)} onRetry={() => void refetch()} />;
    return <Spinner />;
  };

  return (
    <section aria-labelledby={headingId} className="panel">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4">
        <h2 id={headingId}>{t(($) => $.rotation.title)}</h2>
        <Link to="/champions" className="text-link text-sm text-muted">
          {t(($) => $.detail.back)}
        </Link>
      </div>
      {content()}
    </section>
  );
}
