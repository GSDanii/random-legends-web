import { useTranslation } from 'react-i18next';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { Button } from '#/shared/ui/Button';
import { ErrorState } from '#/shared/ui/ErrorState';

interface LoadMoreProps {
  readonly error: Error | null;
  readonly isLoading: boolean;
  readonly onLoadMore: () => void;
}

export function LoadMore({ error, isLoading, onLoadMore }: LoadMoreProps) {
  const { t } = useTranslation('community');

  if (error) return <ErrorState code={errorCodeOf(error)} onRetry={onLoadMore} />;

  return (
    <div className="py-4">
      <Button
        variant="outline"
        aria-disabled={isLoading}
        onClick={() => {
          if (!isLoading) onLoadMore();
        }}
      >
        {t(($) => $.list.loadMore)}
      </Button>
    </div>
  );
}
