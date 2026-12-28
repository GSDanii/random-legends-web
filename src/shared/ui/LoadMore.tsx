import { useTranslation } from 'react-i18next';
import { errorCodeOf } from '#/shared/domain/error-code-of';
import { retryAfterOf } from '#/shared/domain/retry-after-of';
import { Button } from './Button';
import { ErrorState } from './ErrorState';

interface LoadMoreProps {
  readonly error: Error | null;
  readonly isLoading: boolean;
  readonly onLoadMore: () => void;
}

export function LoadMore({ error, isLoading, onLoadMore }: LoadMoreProps) {
  const { t } = useTranslation();

  if (error) {
    return (
      <ErrorState
        code={errorCodeOf(error)}
        retryAfterSeconds={retryAfterOf(error)}
        onRetry={onLoadMore}
      />
    );
  }

  return (
    <div className="py-2">
      <Button
        variant="secondary"
        aria-disabled={isLoading}
        onClick={() => {
          if (!isLoading) onLoadMore();
        }}
      >
        {t(($) => $.common.loadMore)}
      </Button>
    </div>
  );
}
